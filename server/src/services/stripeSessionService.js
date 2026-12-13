import prisma from "../lib/prisma.js";
import {
  getStripeClient,
  createStripeCheckoutSession,
  retrieveStripeCheckoutSession,
} from "./stripeService.js";

export const prepareStripeSession = async (orderId, userId) => {
  getStripeClient();
  if (!userId) {
    throw new Error("Authentication required.");
  }

  const { order, payment } = await prisma.$transaction(
    async (tx) => {
      const order = await tx.order.findFirst({
        where: {
          id: orderId,
          userId,
        },
        include: {
          items: true,
          payments: true,
        },
      });

      if (!order) {
        throw new Error("Order not found.");
      }

      if (
        order.paymentMethod !== "ONLINE" ||
        order.status !== "PENDING" ||
        order.paymentStatus !== "UNPAID" ||
        order.paidCents !== 0 ||
        order.refundedCents !== 0 ||
        order.currency !== "USD" ||
        order.totalCents <= 0
      ) {
        throw new Error("Order is not eligible for online payment.");
      }

      if (
        order.payments.length > 1 ||
        order.payments.some(
          (payment) =>
            payment.provider !== "STRIPE" ||
            payment.status !== "PENDING" ||
            payment.isLiveMode !== false ||
            payment.refundedCents !== 0 ||
            payment.paidAt ||
            payment.idempotencyKey !== `fds-stripe-${order.id}`,
        )
      ) {
        throw new Error("Existing payments require reconciliation.");
      }

      // Bound creation retries to well inside Stripe's idempotency retention.
      if (!order.payments[0]?.stripeCheckoutSessionId &&
          Date.now() - order.createdAt.getTime() > 15 * 60_000) {
        throw new Error("Checkout creation window closed; recover or cancel the order.");
      }
      // Serialize against cancellation of an order without a payment.
      await tx.order.update({where:{id:order.id},data:{lastActivityAt:new Date()}});
      const idempotencyKey = `fds-stripe-${order.id}`;

      const payment = await tx.payment.upsert({
        where: { idempotencyKey },

        create: {
          orderId: order.id,
          provider: "STRIPE",
          method: "CARD",
          status: "PENDING",
          currency: order.currency,
          amountCents: order.totalCents,
          refundedCents: 0,
          idempotencyKey,
          isLiveMode: false,
          metadata: { checkoutMode: "embedded" },
        },

        update: {},
      });

      if (
        payment.orderId !== order.id ||
        payment.provider !== "STRIPE" ||
        payment.status !== "PENDING" ||
        payment.amountCents !== order.totalCents ||
        payment.currency !== order.currency ||
        payment.isLiveMode !== false
      ) {
        throw new Error("Payment requires reconciliation.");
      }

      return { order, payment };
    },
    {
      isolationLevel: "Serializable",
    },
  );

  const session = payment.stripeCheckoutSessionId
    ? await retrieveStripeCheckoutSession(payment.stripeCheckoutSessionId)
    : await createStripeCheckoutSession(order, payment.metadata?.checkoutMode === "embedded");

  if (
    session.mode !== "payment" ||
    session.livemode !== false ||
    session.client_reference_id !== order.id ||
    session.metadata?.orderId !== order.id ||
    session.amount_total !== order.totalCents ||
    session.currency !== "usd"
  ) {
    throw new Error("Stripe session does not match order.");
  }

  const updated = await prisma.payment.updateMany({
    where: {
      id: payment.id,
      status: "PENDING",
      OR: [
        { stripeCheckoutSessionId: null },
        { stripeCheckoutSessionId: session.id },
      ],
    },
    data: {
      stripeCheckoutSessionId: session.id,
    },
  });

  if (updated.count !== 1) {
    throw new Error("Payment requires reconciliation.");
  }

  if (
    session.status !== "open" ||
    session.payment_status !== "unpaid" ||
    !(session.url || session.client_secret)
  ) {
    throw new Error("Stripe session is no longer payable.");
  }

  if (["embedded_page", "embedded"].includes(session.ui_mode) && session.client_secret) {
    return { orderId: order.id, sessionId: session.id, clientSecret: session.client_secret };
  }
  const checkoutUrl = new URL(session.url);

  if (
    checkoutUrl.protocol !== "https:" ||
    checkoutUrl.hostname !== "checkout.stripe.com"
  ) {
    throw new Error("Invalid Stripe checkout URL.");
  }

  return {
    reused: Boolean(payment.stripeCheckoutSessionId),
    orderId: order.id,
    sessionId: session.id,
    checkoutUrl: checkoutUrl.href,
  };
};

