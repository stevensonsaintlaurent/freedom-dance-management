import prisma from "../lib/prisma.js";

import { verifyPaidSession } from "./stripeCheckoutContract.js";

import {
  validateOrderFulfillment,
  fulfillPaidOrder,
} from "./orderFulfillmentService.js";

export async function fulfillStripePayment(session) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await fulfillStripePaymentOnce(session);
    } catch (error) {
      if (error.code !== "P2034" || attempt === 3) {
        throw error;
      }

      await new Promise(resolve =>
        setTimeout(resolve, 100 * (2 ** attempt))
      );
    }
  }
}

async function fulfillStripePaymentOnce(session) {
  if (!session || session.livemode !== false) {
    throw new Error("Live Stripe payments are disabled.");
  }

  return prisma.$transaction(
    async (tx) => {
      const payment = await tx.payment.findUnique({
        where: {
          stripeCheckoutSessionId: session.id,
        },
      });

      if (!payment) {
        throw new Error("Stripe payment record not found.");
      }

      const order = await tx.order.findUniqueOrThrow({
        where: { id: payment.orderId },

        include: {
          items: {
            include: {
              weeklyClassBooking: true,
              membershipBilling: true,
            },
          },
          payments: true,
        },
      });

      const paymentIntentId = verifyPaidSession(session, order, payment);

      if (
        order.payments.length !== 1 ||
        payment.refundedCents !== 0 ||
        order.refundedCents !== 0 ||
        !order.items.length ||
        order.items.reduce((sum, item) => sum + item.totalCents, 0) !==
          order.totalCents
      ) {
        throw new Error("Payment requires reconciliation.");
      }

      if (payment.status === "SUCCEEDED") {
        if (
          payment.stripePaymentIntentId !== paymentIntentId ||
          order.status !== "COMPLETED" ||
          order.paymentStatus !== "PAID" ||
          order.paidCents !== order.totalCents ||
          order.items.some((item) => item.status !== "FULFILLED")
        ) {
          throw new Error("Payment requires reconciliation.");
        }

        return {
          reused: true,
          order,
          payment,
        };
      }

      if (
        order.status !== "PENDING" ||
        order.paymentStatus !== "UNPAID" ||
        order.paidCents !== 0 ||
        payment.status !== "PENDING" ||
        payment.isLiveMode !== false ||
        payment.paidAt
      ) {
        throw new Error("Order requires payment review.");
      }

      await validateOrderFulfillment(tx, order);

      const paidAt = new Date();

      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },

        data: {
          status: "SUCCEEDED",
          stripePaymentIntentId: paymentIntentId,

          stripeCustomerId:
            typeof session.customer === "string" ? session.customer : null,

          paidAt,
        },
      });

      const completedOrder = await fulfillPaidOrder(tx, order, paidAt);

      return {
        reused: false,
        order: completedOrder,
        payment: updatedPayment,
      };
    },
    {
      isolationLevel: "Serializable",
      maxWait: 10000,
      timeout: 60000,
    },
  );
}
