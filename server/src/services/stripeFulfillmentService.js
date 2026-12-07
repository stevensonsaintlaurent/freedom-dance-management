import prisma from "../lib/prisma.js";

import { verifyPaidSession } from "./stripeCheckoutContract.js";

import {
  validateOrderFulfillment,
  fulfillPaidOrder,
} from "./orderFulfillmentService.js";

export const fulfillStripePayment = async (session) => {
  if (session.livemode !== false) {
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
        where: {
          id: payment.orderId,
        },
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

      // Prevent duplicate fulfillment.
      if (payment.status === "SUCCEEDED") {
        if (
          payment.stripePaymentIntentId !== paymentIntentId ||
          order.paymentStatus !== "PAID"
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
        order.refundedCents !== 0 ||
        payment.status !== "PENDING" ||
        payment.isLiveMode !== false
      ) {
        throw new Error("Order requires payment review.");
      }

      await validateOrderFulfillment(tx, order);

      const paidAt = new Date();

      const updatedPayment = await tx.payment.update({
        where: {
          id: payment.id,
        },
        data: {
          status: "SUCCEEDED",
          stripePaymentIntentId: paymentIntentId,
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
};
