import { createHash, randomUUID } from "node:crypto";

import {
  validateMembershipPurchase,
  reserveMembership,
} from "./membershipPurchaseService.js";
import {
  validateOrderFulfillment,
  fulfillPaidOrder,
} from "./orderFulfillmentService.js";
import prisma from "../lib/prisma.js";

import {
  calculateCheckoutQuote,
  CheckoutError,
} from "./checkoutPricingService.js";

import { ensureSessionAvailable } from "./weeklyBookingService.js";

import { createBookingNotifications } from "./notificationService.js";

import { createCheckoutSchema } from "../validators/checkoutValidator.js";

import { localToUtc } from "../utils/rentalDateTime.js";
import environment from "../config/env.js";

// ==========================================
// CONFIGURATION
// ==========================================

const ACTIVE_BOOKING_STATUSES = ["PENDING", "CONFIRMED"];

const ORDER_INCLUDE = {
  items: {
    include: {
      weeklyClassBooking: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  },
};

// ==========================================
// REQUEST VALIDATION
// ==========================================

const validateRequest = (input) => {
  const result = createCheckoutSchema.safeParse(input);

  if (!result.success) {
    throw new CheckoutError(
      "Invalid checkout request.",
      400,
      "INVALID_CHECKOUT_REQUEST",
    );
  }

  return result.data;
};

// ==========================================
// REQUEST HASH
// ==========================================

const createRequestHash = (request) => {
  const normalized = {
    customer: {
      firstName: request.customer.firstName,
      lastName: request.customer.lastName,
      email: request.customer.email,
      phone: request.customer.phone,
    },

    items: request.items
      .map((item) => ({
        type: item.type,
        productId: item.productId,
        serviceDate: item.serviceDate ?? null,
        quantity: item.quantity,
      }))
      .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),

    paymentMethod: request.paymentMethod,

    marketingConsent: request.marketingConsent,

    notes: request.notes ?? null,
  };

  return createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
};

// ==========================================
// ORDER REFERENCE
// ==========================================

const createOrderReference = () => {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");

  return `FDS-ORD-${date}-${randomUUID()}`;
};

// ==========================================
// DUPLICATE REQUEST PROTECTION
// ==========================================

const verifyExistingOrder = (existing, requestHash) => {
  if (existing.requestHash !== requestHash) {
    throw new CheckoutError(
      "This checkout request ID has already been used.",
      409,
      "IDEMPOTENCY_CONFLICT",
    );
  }

  return {
    order: existing,
    reused: true,
  };
};

// ==========================================
// SHARED SCHEDULING ERROR MAPPING
// ==========================================

const mapSchedulingError = (error) => {
  const messages = {
    CLASS_NOT_AVAILABLE: "This class is no longer available.",

    INVALID_CLASS_DAY: "The selected date does not match the class schedule.",

    STUDIO_CANCELLED: "The studio is closed on the selected date.",

    CLASS_CANCELLED: "The selected class has been cancelled.",

    INVALID_CLASS_SCHEDULE: "The class schedule is invalid.",

    ROOM_NOT_AVAILABLE: "The assigned room is unavailable.",

    EVENT_CONFLICT: "The class conflicts with a special event.",

    ROOM_SCHEDULE_CONFLICT: "The class conflicts with another studio activity.",
  };

  if (Object.hasOwn(messages, error.message)) {
    return new CheckoutError(messages[error.message], 409, error.message);
  }

  return error;
};

// ==========================================
// VERIFY CLASS RESERVATION
// ==========================================

const verifyClassReservation = async (tx, item, customer) => {
  try {
    await ensureSessionAvailable(tx, item.productId, item.serviceDate);
  } catch (error) {
    throw mapSchedulingError(error);
  }

  const date = item.serviceDate.toISOString().slice(0, 10);

  const startsAt = localToUtc(date, item.metadata.startTimeMinutes);

  if (startsAt.getTime() <= Date.now()) {
    throw new CheckoutError(
      "This class has already started.",
      409,
      "CLASS_ALREADY_STARTED",
    );
  }

  const existingBooking = await tx.weeklyClassBooking.findFirst({
    where: {
      weeklyClassId: item.productId,

      classDate: item.serviceDate,

      guestEmail: customer.email,

      status: {
        in: ACTIVE_BOOKING_STATUSES,
      },
    },

    select: {
      id: true,
    },
  });

  if (existingBooking) {
    throw new CheckoutError(
      "You already have an active reservation for this class.",
      409,
      "ALREADY_BOOKED",
    );
  }

  return startsAt;
};

// ==========================================
// CREATE WEEKLY CLASS ORDER ITEM
// ==========================================

const createWeeklyClassItem = async (tx, order, item, request, startsAt) => {
  const endsAt = new Date(
    startsAt.getTime() + item.metadata.durationMinutes * 60000,
  );

  const orderItem = await tx.orderItem.create({
    data: {
      orderId: order.id,

      type: "WEEKLY_CLASS",

      productId: item.productId,

      title: item.title,
      description: item.description,

      quantity: 1,

      unitPriceCents: item.unitPriceCents,
      subtotalCents: item.subtotalCents,
      discountCents: item.discountCents,
      taxCents: item.taxCents,
      totalCents: item.totalCents,

      serviceDate: item.serviceDate,

      startsAt,
      endsAt,

      status: "RESERVED",

      metadata: item.metadata,
    },
  });

  const booking = await tx.weeklyClassBooking.create({
    data: {
      bookingReference: order.reference,

      guestFirstName: request.customer.firstName,

      guestLastName: request.customer.lastName,

      guestEmail: request.customer.email,

      guestPhone: request.customer.phone,

      weeklyClassId: item.productId,

      classDate: item.serviceDate,

      status: "PENDING",

      priceCents: item.totalCents,

      marketingConsent: request.marketingConsent,

      smsConsent: false,

      notes: request.notes ?? null,

      orderItemId: orderItem.id,
    },
  });

  await createBookingNotifications(tx, booking.id);

  return booking;
};

// ==========================================
// CREATE CHECKOUT ORDER
// ==========================================

export const createCheckoutOrder = async (input, userId = null) => {
  const request = validateRequest(input);

  // Zelle is a manually verified payment method.
  if (request.paymentMethod === "ZELLE" && (!environment.isTest || !userId)) {
    throw new CheckoutError("Zelle is available only to signed-in test customers for now.", 403, "ZELLE_DISABLED");
  }

  if (request.paymentMethod === "ONLINE") {
    if (!userId) {
      throw new CheckoutError("Sign in to pay online.", 401, "AUTH_REQUIRED");
    }

    if (
      !environment.isTest || !environment.stripeSandbox ||
      !environment.stripeEnabled ||
      !environment.paymentsEnabled ||
      !process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")
    ) {
      throw new CheckoutError(
        "Online payments are currently unavailable.",
        503,
        "ONLINE_PAYMENT_DISABLED",
      );
    }
  }

  const hasMembership = request.items.some(
    (item) => item.type === "MEMBERSHIP",
  );
  if (hasMembership && !userId)
    throw new CheckoutError(
      "Sign in to purchase a membership",
      401,
      "AUTH_REQUIRED",
    );
  if (hasMembership && request.items.length !== 1)
    throw new CheckoutError(
      "Purchase memberships separately",
      409,
      "SEPARATE_MEMBERSHIP_CHECKOUT",
    );

  // Marketing consent requires versioned
  // consent collection before activation.

  if (request.marketingConsent) {
    throw new CheckoutError(
      "Marketing subscriptions are not available yet.",
      400,
      "MARKETING_CONSENT_DISABLED",
    );
  }

  const requestHash = userId
    ? createHash("sha256")
        .update(`${userId}:${createRequestHash(request)}`)
        .digest("hex")
    : createRequestHash(request);

  try {
    return await prisma.$transaction(
      async (tx) => {
        // ----------------------------------
        // Idempotency protection
        // ----------------------------------

        const existing = await tx.order.findUnique({
          where: {
            idempotencyKey: request.idempotencyKey,
          },

          include: ORDER_INCLUDE,
        });

        if (existing) {
          return verifyExistingOrder(existing, requestHash);
        }

        // ----------------------------------
        // Server-side pricing and capacity
        // ----------------------------------

        if (userId) {
          const user = await tx.user.findUnique({ where: { id: userId } });
          if (
            !user?.isActive ||
            user.email.toLowerCase() !== request.customer.email
          )
            throw new CheckoutError(
              "Use your account email",
              403,
              "ACCOUNT_MISMATCH",
            );
        }
        if (request.paymentMethod === "ONLINE" && await tx.order.findFirst({where:{userId,paymentMethod:"ONLINE",status:"PENDING"},select:{id:true}})) throw new CheckoutError("Recover your pending online order from your dashboard first.",409,"PENDING_ONLINE_ORDER");
        const quote = await calculateCheckoutQuote(request.items, tx);

        // ----------------------------------
        // Validate all reservations
        // ----------------------------------

        const validatedItems = [];

        for (const item of quote.items) {
          if (item.type === "MEMBERSHIP") {
            await validateMembershipPurchase(tx, userId, item);
            validatedItems.push({ item });
            continue;
          }
          const startsAt = await verifyClassReservation(
            tx,
            item,
            request.customer,
          );

          validatedItems.push({
            item,
            startsAt,
          });
        }

        // ----------------------------------
        // Create parent order
        // ----------------------------------

        const order = await tx.order.create({
          data: {
            reference: createOrderReference(),
            userId,

            guestFirstName: request.customer.firstName,

            guestLastName: request.customer.lastName,

            guestEmail: request.customer.email,

            guestPhone: request.customer.phone,

            status: "PENDING",

            paymentStatus: "UNPAID",

            paymentMethod: request.paymentMethod,

            currency: quote.currency,

            subtotalCents: quote.subtotalCents,

            discountCents: quote.discountCents,

            taxCents: quote.taxCents,

            totalCents: quote.totalCents,

            paidCents: 0,
            refundedCents: 0,

            marketingConsent: false,
            smsConsent: false,
            checkoutReminderConsent: false,

            idempotencyKey: request.idempotencyKey,

            requestHash,
          },
        });

        // ----------------------------------
        // Create linked reservations
        // ----------------------------------

        for (const { item, startsAt } of validatedItems) {
          if (item.type === "MEMBERSHIP")
            await reserveMembership(tx, order, item);
          else await createWeeklyClassItem(tx, order, item, request, startsAt);
        }

        // ----------------------------------
        // Return completed transaction data
        // ----------------------------------

        const created = await tx.order.findUniqueOrThrow({
          where: {
            id: order.id,
          },

          include: ORDER_INCLUDE,
        });

        if (created.totalCents === 0) {
          await validateOrderFulfillment(tx, created);
          const completed = await fulfillPaidOrder(tx, created, new Date());
          return { order: completed, reused: false };
        }
        return {
          order: created,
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
    if (error.code === "P2034" || error.code === "P2002") {
      // A concurrent request may have already
      // completed the same checkout.

      const existing = await prisma.order.findUnique({
        where: {
          idempotencyKey: request.idempotencyKey,
        },

        include: ORDER_INCLUDE,
      });

      if (existing) {
        return verifyExistingOrder(existing, requestHash);
      }

      throw new CheckoutError(
        "Checkout availability changed. Please try again.",
        409,
        "CHECKOUT_CONFLICT",
      );
    }

    throw error;
  }
};
