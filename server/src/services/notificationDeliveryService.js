import environment from "../config/env.js";
import { randomUUID } from "node:crypto";

import prisma from "../lib/prisma.js";

import { sendEmail } from "./emailService.js";

import { localToUtc } from "../utils/rentalDateTime.js";

import { buildEmailTemplate } from "./notificationTemplateService.js";

// ==========================================
// CONFIGURATION
// ==========================================

const BATCH_SIZE = 20;
const LOCK_DURATION_MS = 5 * 60 * 1000;
const RETRY_DELAY_MS = 60 * 1000;

// ==========================================
// ENABLED CHANNELS
// ==========================================

const getEnabledChannels = () => {
  if (environment.isTest) return [];

  const channels = [];

  if (environment.emailEnabled && environment.notificationWorkerEnabled) {
    channels.push("EMAIL");
  }

  // SMS remains disabled until Twilio is ready
  // and opt-out processing is implemented.

  return channels;
};

// ==========================================
// UPDATE OWNED DELIVERY
// ==========================================

const updateDelivery = async (delivery, data, db = prisma) => {
  return db.notificationDelivery.updateMany({
    where: {
      id: delivery.id,
      status: "PROCESSING",
      lockToken: delivery.lockToken,
    },

    data: {
      ...data,
      lockedUntil: null,
      lockToken: null,
    },
  });
};

// ==========================================
// CANCEL DELIVERY
// ==========================================

const cancelDelivery = async (delivery, reason, db = prisma) => {
  const saved = await updateDelivery(delivery, {
    status: "CANCELLED",
    lastError: reason,
  }, db);

  if (saved.count !== 1) return { status: "REVIEW_REQUIRED" };

  return {
    status: "CANCELLED",
    reason,
  };
};

// ==========================================
// VALIDATE BEFORE SENDING
// ==========================================

const validateDelivery = async (delivery, db = prisma, simulation = false) => {
  if (delivery.payload?.isTest === true && !simulation) {
    return "Test notification must never be delivered.";
  }

  const now = new Date();

  if (delivery.expiresAt && delivery.expiresAt <= now) {
    return "Notification has expired.";
  }

  if (delivery.payload?.audience === "CUSTOMER") {
    if (!delivery.orderId) {
      return "Missing customer order.";
    }

    const order = await db.order.findUnique({
      where: { id: delivery.orderId },
      include: {
        items: {
          include: { weeklyClassBooking: true },
        },
      },
    });

    if (
      !order ||
      order.status !== "COMPLETED" ||
      order.paymentStatus !== "PAID" ||
      order.paidCents !== order.totalCents ||
      order.totalCents <= 0 ||
      order.refundedCents !== 0 ||
      order.currency !== "USD"
    ) return "Order payment is no longer valid.";

    if (order.userId) {
      if (
        delivery.userId !== order.userId ||
        !delivery.user?.isActive ||
        delivery.user.email !== delivery.recipient
      ) return "Customer account or email has changed.";
    } else {
      const emails = [...new Set(order.items
        .map(item => item.weeklyClassBooking?.guestEmail)
        .filter(Boolean))];

      if (emails.length !== 1 || emails[0] !== delivery.recipient)
        return "Guest email does not match order.";
    }

    if (delivery.type === "PAYMENT_RECEIPT") {
      if (delivery.payload.amountCents !== order.paidCents)
        return "Receipt amount does not match payment.";
      return null;
    }

    if (!["MEMBERSHIP_ACTIVATED", "MEMBERSHIP_EXPIRING"]
      .includes(delivery.type))
      return "Unsupported customer notification.";

    if (!delivery.userId || !delivery.payload.subscriptionId)
      return "Missing membership information.";

    const subscription =
      await db.membershipSubscription.findUnique({
        where: { id: delivery.payload.subscriptionId },
      });

    if (
      !subscription ||
      subscription.userId !== delivery.userId ||
      subscription.status !== "ACTIVE" ||
      !subscription.currentPeriodEnd ||
      subscription.currentPeriodEnd <= now ||
      subscription.currentPeriodEnd.toISOString() !==
        delivery.payload.periodEnd
    ) return "Membership status or period has changed.";

    if (
      delivery.type === "MEMBERSHIP_EXPIRING" &&
      delivery.user.notificationPreference?.remindersEnabled === false
    ) return "Membership reminders are disabled.";

    return null;
  }

  const booking = delivery.weeklyBooking;
  const user = delivery.user;

  if (!["STAFF", "STUDENT"].includes(delivery.payload?.audience)) {
    return "Unknown notification audience.";
  }
  if (
    ![
      "BOOKING_RECEIVED",
      "BOOKING_CONFIRMED",
      "CLASS_REMINDER",
      "BOOKING_CANCELLED",
    ].includes(delivery.type)
  ) {
    return "Notification type not yet enabled for delivery.";
  }

  if (delivery.payload?.audience === "STAFF") {
    if (!user || !user.isActive) {
      return "Staff account is no longer active.";
    }

    if (
      !["ADMIN", "MANAGER"].includes(user.role) &&
      (user.role !== "INSTRUCTOR" ||
        user.id !== booking?.weeklyClass?.instructorId)
    ) {
      return "Staff member is no longer assigned to this class.";
    }

    if (user.notificationPreference?.emailEnabled === false) {
      return "Staff email notifications are disabled.";
    }

    if (user.email !== delivery.recipient) {
      return "Staff email address has changed.";
    }
  }

  if (delivery.weeklyBookingId && !booking) {
    return "Booking no longer exists.";
  }

  if (!booking) {
    return "Missing booking information.";
  }

  if (
    delivery.payload?.audience === "STUDENT" &&
    booking.guestEmail !== delivery.recipient
  ) {
    return "Student email address has changed.";
  }

  const activeBookingTypes = [
    "BOOKING_RECEIVED",
    "BOOKING_CONFIRMED",
    "CLASS_REMINDER",
    "CLASS_RESTORED",
    "CLASS_RESCHEDULED",
  ];

  if (activeBookingTypes.includes(delivery.type)) {
    if (booking.status === "CANCELLED") {
      return "Booking has been cancelled.";
    }

    if (!booking.weeklyClass.isActive) {
      return "Class is no longer active.";
    }

    const startsAt = localToUtc(
      booking.classDate.toISOString().slice(0, 10),
      booking.weeklyClass.startTimeMinutes,
    );

    if (startsAt <= now) {
      return "Class has already started.";
    }

    const [studioCancellation, classCancellation] = await Promise.all([
      db.studioCancellation.findUnique({
        where: {
          classDate: booking.classDate,
        },
      }),

      db.classCancellation.findUnique({
        where: {
          weeklyClassId_classDate: {
            weeklyClassId: booking.weeklyClassId,
            classDate: booking.classDate,
          },
        },
      }),
    ]);

    if (studioCancellation?.isActive || classCancellation?.isActive) {
      return "Class session has been cancelled.";
    }
  }

  if (
    delivery.type === "BOOKING_RECEIVED" &&
    delivery.payload?.audience === "STUDENT" &&
    booking.status === "CONFIRMED"
  ) {
    return "Booking receipt superseded by confirmation.";
  }

  if (delivery.type === "BOOKING_CONFIRMED" && booking.status !== "CONFIRMED") {
    return "Booking is not confirmed.";
  }

  if (delivery.type === "BOOKING_CANCELLED" && booking.status !== "CANCELLED") {
    return "Booking is not cancelled.";
  }

  if (delivery.type === "CLASS_REMINDER") {
    const currentStartsAt = localToUtc(
      booking.classDate.toISOString().slice(0, 10),
      booking.weeklyClass.startTimeMinutes,
    );

    if (
      delivery.payload?.classStartsAt &&
      delivery.payload.classStartsAt !== currentStartsAt.toISOString()
    ) {
      return "Class schedule has changed.";
    }
  }

  return null;
};

// ==========================================
// PROCESS ONE NOTIFICATION
// ==========================================

const processDeliveryInternal = async (
  id,
  db,
  sender,
  simulation = false
) => {
  const now = new Date();
  const channels = simulation ? ["EMAIL"] : getEnabledChannels();

  if (!channels.length) {
    return { status: "SKIPPED" };
  }

  const candidate = await db.notificationDelivery.findUnique({
    where: { id },
  });

  if (!candidate || candidate.attemptCount >= candidate.maxAttempts) {
    return { status: "SKIPPED" };
  }

  if (
    simulation &&
    (
      candidate.payload?.isTest !== true ||
      !candidate.recipient?.endsWith("@example.invalid")
    )
  ) {
    return { status: "SKIPPED" };
  }

  const controlledRecipient = simulation
    ? candidate.recipient
    : environment.controlledEmailRecipient;

  const cutoffValue =
    simulation ? "2000-01-01T00:00:00Z" : environment.controlledEmailCreatedAfter;

  const cutoff = new Date(cutoffValue || "");

  if (
    !controlledRecipient ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(controlledRecipient) ||
    !cutoffValue ||
    !Number.isFinite(cutoff.getTime()) ||
    candidate.recipient?.trim().toLowerCase() !== controlledRecipient ||
    candidate.createdAt < cutoff
  ) {
    return { status: "SKIPPED" };
  }

  const lockToken = randomUUID();

  // Claim the record atomically.
  const claimed = await db.notificationDelivery.updateMany({
    where: {
      id,
      channel: { in: channels },

      status: {
        in: ["PENDING", "FAILED"],
      },

      attemptCount: candidate.attemptCount,
      recipient: candidate.recipient,
      createdAt: { gte: cutoff },

      scheduledAt: { lte: now },
      nextAttemptAt: { lte: now },
    },

    data: {
      status: "PROCESSING",
      lockToken,

      lockedUntil: new Date(now.getTime() + LOCK_DURATION_MS),

      attemptCount: {
        increment: 1,
      },
    },
  });

  if (claimed.count === 0) {
    return { status: "SKIPPED" };
  }

  const delivery = await db.notificationDelivery.findUnique({
    where: { id },

    include: {
      user: {
        include: {
          notificationPreference: true,
        },
      },

      weeklyBooking: {
        include: {
          weeklyClass: true,
        },
      },
    },
  });

  if (!delivery || delivery.lockToken !== lockToken) {
    return { status: "SKIPPED" };
  }

  let providerAccepted = false;
  let providerAttempted = false;
  let acceptedResult;

  try {
    const invalidReason = await validateDelivery(delivery, db, simulation);

    if (invalidReason) {
      return await cancelDelivery(delivery, invalidReason, db);
    }

    // Use the current booking status instead of
    // relying entirely on the original payload.

    const payload = {
      ...delivery.payload,

      status: delivery.weeklyBooking?.status || delivery.payload?.status,
    };

    if (delivery.channel !== "EMAIL") {
      throw new Error("Unsupported delivery channel.");
    }

    const template = buildEmailTemplate({
      type: delivery.type,
      payload,
      subject: delivery.subject,
    });

    // Recheck ownership immediately before sending.

    const ownership = await db.notificationDelivery.findFirst({
      where: {
        id,
        status: "PROCESSING",
        lockToken,
        lockedUntil: {
          gt: new Date(),
        },
      },
    });

    if (!ownership) {
      return { status: "SKIPPED" };
    }

    // Recheck the latest staff notification preferences
    // immediately before contacting the email provider.

    if (delivery.payload?.audience === "STAFF") {
      const currentUser = await db.user.findUnique({
        where: {
          id: delivery.userId,
        },
        select: {
          isActive: true,
          email: true,
          notificationPreference: {
            select: {
              emailEnabled: true,
              remindersEnabled: true,
            },
          },
        },
      });

      if (!currentUser || !currentUser.isActive) {
        return await cancelDelivery(
          delivery,
          "Staff account is no longer active.", db);
      }

      if (currentUser.email !== delivery.recipient) {
        return await cancelDelivery(
          delivery,
          "Staff email address has changed.", db);
      }

      if (currentUser.notificationPreference?.emailEnabled === false) {
        return await cancelDelivery(
          delivery,
          "Email notifications are disabled.", db);
      }

      if (
        delivery.type === "CLASS_REMINDER" &&
        currentUser.notificationPreference?.remindersEnabled === false
      ) {
        return await cancelDelivery(delivery, "Class reminders are disabled.", db);
      }
    }

    providerAttempted = true;
    const result = await sender({
      to: delivery.recipient,
      ...template,
      idempotencyKey: `fds-notification-${delivery.id}`,
    });

    if (result.skipped) {
      providerAttempted = false;
      const saved = await updateDelivery(delivery, {
        status: "PENDING",
        attemptCount: { decrement: 1 },
      }, db);
      if (saved.count !== 1) return { status: "REVIEW_REQUIRED" };

      return { status: "SKIPPED" };
    }

    if (!result.success) {
      throw new Error("Email provider rejected delivery.");
    }

    providerAccepted = true;
    acceptedResult = result;

    const saved = await updateDelivery(delivery, {
      status: "SENT",

      provider: result.provider,
      providerMessageId: result.messageId,

      sentAt: new Date(),
      lastError: null,
    }, db);

    if (saved.count !== 1) {
      throw new Error(
        "Provider accepted email but delivery status could not be saved.",
      );
    }

    return { status: "SENT" };
  } catch (error) {
    // Once the provider call begins, its outcome may be uncertain.
    // Keep the record out of the retry queue until manually reconciled.
    if (providerAttempted || providerAccepted) {
      try {
        await db.notificationDelivery.updateMany({
          where: { id, status: "PROCESSING", lockToken },
          data: {
            provider: "RESEND",
            ...(acceptedResult?.messageId
              ? { providerMessageId: acceptedResult.messageId }
              : {}),
            lastError: `MANUAL_REVIEW: ${String(error.message || "Unknown provider outcome").slice(0, 950)}`,
            lockedUntil: new Date(),
          },
        });
      } catch (saveError) {
        console.error("Unable to record reconciliation details:", delivery.id);
      }
      console.error("Delivery requires reconciliation:", delivery.id);
      return { status: "REVIEW_REQUIRED" };
    }

    const delay = RETRY_DELAY_MS * Math.pow(2, delivery.attemptCount - 1);

    const saved = await updateDelivery(delivery, {
      status: "FAILED",

      lastError: String(error.message || "Unknown delivery error").slice(
        0,
        1000,
      ),

      nextAttemptAt: new Date(Date.now() + delay),
    }, db);

    if (saved.count !== 1) return { status: "REVIEW_REQUIRED" };
    return {
      status: "FAILED",
    };
  }
};

// ==========================================
// PROCESS PENDING NOTIFICATIONS
// ==========================================


export const processNotificationDelivery = async (id) =>
  processDeliveryInternal(id, prisma, sendEmail, false);

const simulationTransactions = new WeakSet();

export const withNotificationSimulation = async (callback) => {
  if (
    !environment.isTest ||
    environment.emailEnabled ||
    environment.notificationWorkerEnabled ||
    typeof callback !== "function"
  ) {
    throw new Error("Isolated notification simulation required.");
  }

  const rollback = new Error("SIMULATION_ROLLBACK");
  let result;

  try {
    await prisma.$transaction(async tx => {
      const [database] = await tx.$queryRaw`
        SELECT current_database() AS name,
               current_user AS username,
               host(inet_server_addr()) AS host
      `;

      if (
        database.name !== "freedom_dance_studio_test" ||
        database.username !== "freedom_test_user" ||
        database.host !== "127.0.0.1"
      ) {
        throw new Error("Simulation database safety check failed.");
      }

      simulationTransactions.add(tx);

      try {
        result = await callback(tx);
      } finally {
        simulationTransactions.delete(tx);
      }

      throw rollback;
    }, {
      maxWait: 10000,
      timeout: 60000,
    });

    throw new Error("Simulation rollback did not occur.");

  } catch (error) {
    if (error !== rollback) throw error;
  }

  return result;
};

export const simulateNotificationDelivery = async (id, tx, mockSender) => {
  if (!environment.isTest) {
    throw new Error("Simulation requires local test mode.");
  }

  if (
    !tx ||
    tx === prisma ||
    !simulationTransactions.has(tx) ||
    typeof mockSender !== "function" ||
    mockSender === sendEmail
  ) {
    throw new Error("Simulation requires a transaction and mock sender.");
  }

  const [database] = await tx.$queryRaw`
    SELECT current_database() AS name,
           current_user AS username,
           host(inet_server_addr()) AS host
  `;

  if (
    database.name !== "freedom_dance_studio_test" ||
    database.username !== "freedom_test_user" ||
    database.host !== "127.0.0.1"
  ) {
    throw new Error("Simulation database safety check failed.");
  }

  return processDeliveryInternal(id, tx, mockSender, true);
};
export const processPendingNotifications = async ({
  recipient,
  limit = BATCH_SIZE,
  createdAfter,
  shouldContinue = () => true,
} = {}) => {
  const channels = getEnabledChannels();

  const summary = {
    processed: 0,
    sent: 0,
    failed: 0,
    cancelled: 0,
    skipped: 0,
    reviewRequired: 0,
  };

  if (!channels.length) {
    return summary;
  }

  const now = new Date();
  if (
    !recipient ||
    !(createdAfter instanceof Date) ||
    !Number.isFinite(createdAfter.getTime())
  ) {
    throw new Error(
      "Batch processing requires a recipient and valid creation cutoff.",
    );
  }

  const configuredRecipient =
    environment.controlledEmailRecipient;

  const configuredCutoff = new Date(
    environment.controlledEmailCreatedAfter|| ""
  );

  if (
    !configuredRecipient ||
    !Number.isFinite(configuredCutoff.getTime()) ||
    recipient.trim().toLowerCase() !== configuredRecipient ||
    createdAfter < configuredCutoff
  ) {
    throw new Error(
      "Requested batch is outside controlled delivery scope."
    );
  }

  const deliveries = await prisma.notificationDelivery.findMany({
    where: {
      channel: {
        in: channels,
      },

      status: {
        in: ["PENDING", "FAILED"],
      },

      scheduledAt: {
        lte: now,
      },

      nextAttemptAt: {
        lte: now,
      },

      recipient,
      createdAt: { gte: createdAfter },
      attemptCount: { lt: prisma.notificationDelivery.fields.maxAttempts },
    },

    orderBy: {
      scheduledAt: "asc",
    },

    take: Math.min(Math.max(Number(limit) || BATCH_SIZE, 1), 100),
  });

  for (const delivery of deliveries) {
    if (!shouldContinue()) break;
    if (delivery.attemptCount >= delivery.maxAttempts) {
      summary.skipped++;
      continue;
    }

    const result = await processNotificationDelivery(delivery.id);

    summary.processed++;

    switch (result.status) {
      case "SENT":
        summary.sent++;
        break;

      case "FAILED":
        summary.failed++;
        break;

      case "CANCELLED":
        summary.cancelled++;
        break;

      case "REVIEW_REQUIRED":
        summary.reviewRequired++;
        break;

      default:
        summary.skipped++;
    }
  }

  return summary;
};
// ==========================================
// IDENTIFY INTERRUPTED DELIVERIES
// ==========================================

export const inspectInterruptedDeliveries = async () => {
  const now = new Date();

  const deliveries = await prisma.notificationDelivery.findMany({
    where: {
      status: "PROCESSING",
      OR: [{ lockedUntil: { lte: now } }, { lockedUntil: null }],
    },

    select: {
      id: true,
      type: true,
      channel: true,
      attemptCount: true,
      provider: true,
      providerMessageId: true,
      lockedUntil: true,
    },

    orderBy: {
      updatedAt: "asc",
    },

    take: 100,
  });

  return deliveries;
};

