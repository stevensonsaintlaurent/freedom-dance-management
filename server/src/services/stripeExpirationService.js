import prisma from "../lib/prisma.js";

import { retrieveStripeCheckoutSession } from "./stripeService.js";

import { cancelBookingReminders } from "./notificationService.js";

export async function reconcileExpiredSession(sessionId) {
  const session = await retrieveStripeCheckoutSession(sessionId);

  return applyExpiredSession(session, sessionId);
}

export async function applyExpiredSession(session, sessionId) {
  if (
    session.id !== sessionId ||
    session.livemode !== false ||
    session.mode !== "payment" ||
    session.status !== "expired" ||
    session.payment_status !== "unpaid" ||
    session.payment_intent !== null
  ) {
    throw new Error("Session requires payment reconciliation.");
  }

  return expireReservation(session, sessionId);
}

export async function expireUnstartedOrder(orderId, userId) {
  if (!userId) throw new Error("Authentication required.");
  return expireReservation(null, null, orderId, userId);
}

async function expireReservation(session, sessionId, orderId, userId) {
  return prisma.$transaction(
    async (tx) => {
      const payment = session ? await tx.payment.findUnique({
        where: {
          stripeCheckoutSessionId: sessionId,
        },
      }) : null;

      if (session && !payment) {
        throw new Error("Payment record not found.");
      }

      const order = await tx.order.findUniqueOrThrow({
        where: { id: payment?.orderId ?? orderId },
        include: {
          payments: true,
          items: {
            include: {
              weeklyClassBooking: true,
            },
          },
        },
      });

      if (!session && (order.userId !== userId || order.paymentMethod !== "ONLINE" || order.payments.length !== 0)) throw new Error("Order requires reconciliation.");
      if (session && (
        payment.provider !== "STRIPE" ||
        payment.isLiveMode !== false ||
        payment.currency !== "USD" ||
        order.currency !== "USD" ||
        order.paymentMethod !== "ONLINE" ||
        session.metadata?.orderId !== order.id ||
        session.client_reference_id !== order.id ||
        session.currency !== "usd" ||
        session.amount_total !== order.totalCents ||
        payment.amountCents !== order.totalCents
      )) {
        throw new Error("Payment contract mismatch.");
      }

      if (order.status === "EXPIRED" && (!payment || payment.status === "CANCELLED")) {
        return {
          reused: true,
          orderId: order.id,
          status: order.status,
        };
      }

      if (
        order.status !== "PENDING" ||
        order.paymentStatus !== "UNPAID" ||
        order.paidCents !== 0 ||
        order.refundedCents !== 0 ||
        (payment && (payment.status !== "PENDING" ||
        payment.refundedCents !== 0 ||
        payment.paidAt ||
        payment.stripePaymentIntentId ||
        order.payments.length !== 1)) ||
        !order.items.length
      ) {
        throw new Error("Order requires manual review.");
      }

      const now = new Date();

      for (const item of order.items) {
        if (item.status !== "RESERVED") {
          throw new Error("Order item requires manual review.");
        }

        if (item.type === "WEEKLY_CLASS") {
          const booking = item.weeklyClassBooking;

          if (
            !booking ||
            booking.status !== "PENDING" ||
            booking.paidAt ||
            booking.attendanceStatus
          ) {
            throw new Error("Reservation requires manual review.");
          }

          await tx.weeklyClassBooking.update({
            where: { id: booking.id },
            data: { status: "CANCELLED" },
          });

          await cancelBookingReminders(tx, booking.id);

          await tx.notificationDelivery.updateMany({
            where: {
              weeklyBookingId: booking.id,
              status: {
                in: ["PENDING", "FAILED"],
              },
            },
            data: {
              status: "CANCELLED",
            },
          });
        } else if (item.type !== "MEMBERSHIP") {
          throw new Error("Unsupported reservation type.");
        }

        await tx.orderItem.update({
          where: { id: item.id },
          data: {
            status: "EXPIRED",
            cancelledAt: now,
          },
        });
      }

      if (payment) await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "CANCELLED",
          cancelledAt: now,
          failureCode: "CHECKOUT_EXPIRED",
          failureMessage: "Stripe checkout expired without payment.",
        },
      });

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "EXPIRED",
          paymentStatus: "FAILED",
          lastActivityAt: now,
        },
      });

      return {
        reused: false,
        orderId: order.id,
        status: "EXPIRED",
      };
    },
    {
      isolationLevel: "Serializable",
      maxWait: 10000,
      timeout: 60000,
    },
  );
}
