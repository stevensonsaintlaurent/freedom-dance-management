import { createBookingCancellationEmail } from "./notificationService.js";
import prisma from "../lib/prisma.js";

import { CheckoutError } from "./checkoutPricingService.js";
import { cancelBookingReminders } from "./notificationService.js";

const orderInclude = {
  items: {
    include: {
      weeklyClassBooking: true,
    },
  },
  payments: true,
};

export const cancelOrder = async (orderId, staffId) => {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const staff = staffId
          ? await tx.user.findUnique({
              where: { id: staffId },

              select: {
                id: true,
                role: true,
                isActive: true,
              },
            })
          : null;

        if (!staff?.isActive || !["ADMIN", "MANAGER"].includes(staff.role)) {
          throw new CheckoutError(
            "Order cancellation is not permitted.",
            403,
            "FORBIDDEN",
          );
        }

        const order = await tx.order.findUnique({
          where: { id: orderId },
          include: orderInclude,
        });

        if (!order) {
          throw new CheckoutError("Order not found.", 404, "ORDER_NOT_FOUND");
        }

        if (order.status === "CANCELLED") {
          return {
            order,
            reused: true,
          };
        }

        if (
          order.paymentMethod === "ONLINE" ||
          order.status !== "PENDING" ||
          order.paymentStatus !== "UNPAID" ||
          order.paidCents !== 0 ||
          order.payments.length !== 0
        ) {
          throw new CheckoutError(
            "This order requires a payment or refund review.",
            409,
            "ORDER_NOT_CANCELLABLE",
          );
        }

        if (!order.items.length) {
          throw new CheckoutError(
            "The order has no items.",
            409,
            "EMPTY_ORDER",
          );
        }

        const cancelledAt = new Date();

        for (const item of order.items) {
          if (item.type === "MEMBERSHIP" && item.status === "RESERVED") {
            await tx.orderItem.update({
              where: { id: item.id },
              data: { status: "CANCELLED", cancelledAt },
            });
            continue;
          }
          const booking = item.weeklyClassBooking;

          if (
            item.type !== "WEEKLY_CLASS" ||
            item.status !== "RESERVED" ||
            !booking ||
            booking.paidAt ||
            !["PENDING", "CANCELLED"].includes(booking.status)
          ) {
            throw new CheckoutError(
              "This order requires manual review.",
              409,
              "ORDER_REQUIRES_REVIEW",
            );
          }

          await tx.weeklyClassBooking.update({
            where: { id: booking.id },
            data: { status: "CANCELLED" },
          });

          await tx.orderItem.update({
            where: { id: item.id },

            data: {
              status: "CANCELLED",
              cancelledAt,
            },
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
        }

        for (const item of order.items) {
          if (item.weeklyClassBooking) {
            await createBookingCancellationEmail(
              tx, item.weeklyClassBooking.id
            );
          }
        }

        const cancelled = await tx.order.update({
          where: { id: order.id },

          data: {
            status: "CANCELLED",
            cancelledAt,
            lastActivityAt: cancelledAt,
          },

          include: orderInclude,
        });

        return {
          order: cancelled,
          reused: false,
        };
      },

      {
        isolationLevel: "Serializable",
        maxWait: 10000,
        timeout: 60000,
      },
    );
  } catch (error) {
    if (error.code === "P2034") {
      throw new CheckoutError(
        "Order changed during cancellation. Try again.",
        409,
        "ORDER_CONFLICT",
      );
    }

    throw error;
  }
};
