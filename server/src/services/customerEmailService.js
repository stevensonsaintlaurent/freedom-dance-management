import environment from "../config/env.js";

const DAY = 86400000;

const formatDate = date =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    dateStyle: "long",
  }).format(new Date(date));

async function queueEmail(tx, options) {
  const {
    orderId,
    userId = null,
    recipient,
    type,
    payload,
    scheduledAt = new Date(),
    expiresAt = new Date(Date.now() + 7 * DAY),
    suffix = "initial",
  } = options;

  if (!recipient) return null;

  const dedupeKey =
    `customer:${orderId}:${type}:${suffix}`;

  return tx.notificationDelivery.upsert({
    where: { dedupeKey },
    update: {},
    create: {
      orderId,
      userId,
      recipient,
      type,
      channel: "EMAIL",
      dedupeKey,
      scheduledAt,
      nextAttemptAt: scheduledAt,
      expiresAt,
      payload: {
        ...payload,
        audience: "CUSTOMER",
        isTest: environment.isTest,
      },
      status: "PENDING",
    },
  });
}

export async function queuePaymentReceipt(tx, order) {
  if (
    order.status !== "COMPLETED" ||
    order.paymentStatus !== "PAID" ||
    order.paidCents !== order.totalCents ||
    order.totalCents <= 0 ||
    order.refundedCents !== 0 ||
    order.currency !== "USD"
  ) return;

  const user = order.userId
    ? await tx.user.findUnique({
        where: { id: order.userId },
      })
    : null;

  if (order.userId && (!user?.isActive || !user.email)) {
    return;
  }

  const bookings = order.items
    .map(item => item.weeklyClassBooking)
    .filter(Boolean);

  const emails = [...new Set(
    bookings.map(b => b.guestEmail).filter(Boolean)
  )];

  const recipient = user?.email ||
    (emails.length === 1 ? emails[0] : null);

  if (!recipient) return;

  await queueEmail(tx, {
    orderId: order.id,
    userId: user?.id,
    recipient,
    type: "PAYMENT_RECEIPT",
    payload: {
      firstName: user?.firstName ||
        bookings[0]?.guestFirstName || "Dancer",
      orderReference: order.reference,
      amountCents: order.paidCents,
      items: order.items.map(item => item.title).join(", "),
      paymentMethod: order.paymentMethod,
    },
  });
}

export async function queueMembershipEmails(
  tx, order, subscription
) {
  const user = await tx.user.findUnique({
    where: { id: subscription.userId },
  });

  if (!user?.isActive || !user.email) return;

  const end = new Date(subscription.currentPeriodEnd);

  const payload = {
    firstName: user.firstName,
    subscriptionId: subscription.id,
    planName: subscription.planName,
    startsOn: formatDate(subscription.startsAt),
    expiresOn: formatDate(end),
    periodEnd: end.toISOString(),
    amountCents: subscription.priceCents,
  };

  const common = {
    orderId: order.id,
    userId: user.id,
    recipient: user.email,
    payload,
    suffix: subscription.id,
  };

  await queueEmail(tx, {
    ...common,
    type: "MEMBERSHIP_ACTIVATED",
    expiresAt: end,
  });

  const reminderAt = new Date(end.getTime() - 3 * DAY);

  if (reminderAt > new Date()) {
    await queueEmail(tx, {
      ...common,
      type: "MEMBERSHIP_EXPIRING",
      scheduledAt: reminderAt,
      expiresAt: end,
    });
  }
}
