import { validateMembershipFulfillment, activateMembership } from "./membershipActivationService.js";
import { CheckoutError } from "./checkoutPricingService.js";
import { ensureSessionAvailable } from "./weeklyBookingService.js";
import { createBookingNotifications } from "./notificationService.js";
import { queuePaymentReceipt } from "./customerEmailService.js";

export const validateOrderFulfillment = async (tx, order) => {
  if (!order.items?.length) {
    throw new CheckoutError(
      "The order has no items.",
      409,
      "EMPTY_ORDER"
    );
  }

  for (const item of order.items) {
    if(item.type === "MEMBERSHIP" && item.status === "RESERVED") {
      await validateMembershipFulfillment(tx,order,item); continue;
    }
    if (item.type !== "WEEKLY_CLASS") {
      throw new CheckoutError(
        "Unsupported fulfillment type.",
        409,
        "UNSUPPORTED_FULFILLMENT"
      );
    }

    if (item.status !== "RESERVED") {
      throw new CheckoutError(
        "An order item is no longer reserved.",
        409,
        "ITEM_NOT_RESERVED"
      );
    }

    const booking = item.weeklyClassBooking;

    if (!booking || booking.status !== "PENDING" || booking.paidAt) {
      throw new CheckoutError(
        "The linked reservation cannot be fulfilled.",
        409,
        "INVALID_RESERVATION"
      );
    }

    await ensureSessionAvailable(
      tx,
      booking.weeklyClassId,
      booking.classDate
    ).catch((error) => {
      if (error.code) throw error;

      throw new CheckoutError(
        "A reserved class is no longer available.",
        409,
        "RESERVATION_UNAVAILABLE"
      );
    });
  }
};

export const fulfillPaidOrder = async (tx, order, paidAt) => {
  for (const item of order.items) {
    if(item.type === "MEMBERSHIP") {
      await activateMembership(tx,order,item,paidAt);
      await tx.orderItem.update({where:{id:item.id},data:{status:"FULFILLED",fulfilledAt:paidAt}});
      continue;
    }
    const booking = item.weeklyClassBooking;

    await tx.weeklyClassBooking.update({
      where: { id: booking.id },
      data: {
        status: "CONFIRMED",
        paidAt,
      },
    });

    await tx.orderItem.update({
      where: { id: item.id },
      data: {
        status: "FULFILLED",
        fulfilledAt: paidAt,
      },
    });

    await createBookingNotifications(tx, booking.id);
  }

  const completedOrder = await tx.order.update({
    where: { id: order.id },

    data: {
      status: "COMPLETED",
      paymentStatus: "PAID",
      paidCents: order.totalCents,
      paidAt,
      completedAt: paidAt,
      lastActivityAt: paidAt,
    },

    include: {
      items: {
        include: {
          weeklyClassBooking: true,
        },
      },
      payments: true,
    },
  });

  await queuePaymentReceipt(tx, completedOrder);

  return completedOrder;
};
