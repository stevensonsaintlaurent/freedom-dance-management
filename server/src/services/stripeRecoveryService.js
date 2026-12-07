import prisma from "../lib/prisma.js";

import { retrieveStripeCheckoutSession } from "./stripeService.js";
import { reconcileExpiredSession } from "./stripeExpirationService.js";

import { fulfillStripePayment } from "./stripeFulfillmentService.js";

export async function recoverStripeCheckout(sessionId, userId) {
  if (!userId) {
    throw new Error("Authentication required.");
  }

  const payment = await prisma.payment.findFirst({
    where: {
      stripeCheckoutSessionId: sessionId,
      provider: "STRIPE",
      isLiveMode: false,
      order: {
        userId,
        paymentMethod: "ONLINE",
      },
    },
    include: {
      order: true,
    },
  });

  if (!payment) {
    throw new Error("Payment not found.");
  }

  const session = await retrieveStripeCheckoutSession(sessionId);

  if (
    session.livemode !== false ||
    session.id !== sessionId ||
    session.metadata?.orderId !== payment.orderId ||
    session.client_reference_id !== payment.orderId ||
    session.amount_total !== payment.amountCents ||
    session.currency !== "usd"
  ) {
    throw new Error("Payment verification failed.");
  }

  if (session.status === "complete" && session.payment_status === "paid") {
    await fulfillStripePayment(session);
  } else if (
    session.status === "expired" &&
    session.payment_status === "unpaid" &&
    session.payment_intent === null
  ) {
    await reconcileExpiredSession(session.id);
  }

  const order = await prisma.order.findFirstOrThrow({
    where: {
      id: payment.orderId,
      userId,
    },
    select: {
      id: true,
      reference: true,
      status: true,
      paymentStatus: true,
      paymentMethod: true,
      totalCents: true,
      paidCents: true,
      currency: true,
      items: {
        select: {
          id: true,
          title: true,
          status: true,
        },
      },
    },
  });

  return {
    order,
    sessionStatus: session.status,
    stripePaymentStatus: session.payment_status,
    confirmed:
      order.status === "COMPLETED" &&
      order.paymentStatus === "PAID" &&
      order.paidCents === order.totalCents,
  };
}
