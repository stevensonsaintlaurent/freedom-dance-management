import { createHash } from "node:crypto";

import environment from "../config/env.js";
import prisma from "../lib/prisma.js";

import { CheckoutError } from "./checkoutPricingService.js";

import { manualPaymentSchema } from "../validators/paymentValidator.js";

import {
  validateOrderFulfillment,
  fulfillPaidOrder,
} from "./orderFulfillmentService.js";

const orderInclude = {
  items: {
    include: {
      weeklyClassBooking: true,
    },
  },
  payments: true,
};

// ==========================================
// STAFF AUTHORIZATION
// ==========================================

const verifyStaff = async (tx, staffId) => {
  if (!staffId) {
    throw new CheckoutError("Authentication required.", 401, "AUTH_REQUIRED");
  }

  const staff = await tx.user.findUnique({
    where: { id: staffId },

    select: {
      id: true,
      role: true,
      isActive: true,
    },
  });

  if (!staff?.isActive || !["ADMIN", "MANAGER"].includes(staff.role)) {
    throw new CheckoutError(
      "Payment recording is not permitted.",
      403,
      "FORBIDDEN",
    );
  }

  return staff;
};

// ==========================================
// MANUAL PAYMENT RECORDING
// ==========================================

export const recordManualPayment = async (input, staffId) => {
  const parsed = manualPaymentSchema.safeParse(input);

  if (!parsed.success) {
    throw new CheckoutError(
      "Invalid payment information.",
      400,
      "INVALID_PAYMENT",
    );
  }

  const data = parsed.data;

  // Local tests may record synthetic payments.
  // Production requires payments to be enabled.

  if (!environment.isTest && !environment.paymentsEnabled) {
    throw new CheckoutError(
      "Payment recording is disabled.",
      503,
      "PAYMENTS_DISABLED",
    );
  }

  const requestHash = createHash("sha256")
    .update(
      JSON.stringify({
        orderId: data.orderId,
        method: data.method,
        amountCents: data.amountCents,
        externalReference: data.externalReference ?? null,
        notes: data.notes ?? null,
      }),
    )
    .digest("hex");

  try {
    return await prisma.$transaction(
      async (tx) => {
        const staff = await verifyStaff(tx, staffId);

        // ----------------------------------
        // Duplicate payment protection
        // ----------------------------------

        const existing = await tx.payment.findUnique({
          where: {
            idempotencyKey: data.idempotencyKey,
          },
        });

        if (existing) {
          if (
            existing.provider !== "MANUAL" ||
            existing.isLiveMode !== !environment.isTest ||
            existing.status !== "SUCCEEDED" ||
            existing.metadata?.requestHash !== requestHash
          ) {
            throw new CheckoutError(
              "This payment request ID has already been used.",
              409,
              "IDEMPOTENCY_CONFLICT",
            );
          }

          const order = await tx.order.findUniqueOrThrow({
            where: {
              id: existing.orderId,
            },

            include: orderInclude,
          });

          return {
            payment: existing,
            order,
            reused: true,
          };
        }

        // ----------------------------------
        // Load and validate order
        // ----------------------------------

        const order = await tx.order.findUnique({
          where: {
            id: data.orderId,
          },

          include: orderInclude,
        });

        if (!order) {
          throw new CheckoutError("Order not found.", 404, "ORDER_NOT_FOUND");
        }

        if (
          order.status !== "PENDING" ||
          order.paymentStatus !== "UNPAID" ||
          ! ["PAY_AT_STUDIO", "ZELLE"].includes(order.paymentMethod) ||
          (order.paymentMethod === "ZELLE" && data.method !== "ZELLE") ||
          order.paidCents !== 0 ||
          order.refundedCents !== 0 ||
          order.payments.length !== 0
        ) {
          throw new CheckoutError(
            "This order cannot accept a manual payment.",
            409,
            "ORDER_NOT_PAYABLE",
          );
        }

        if (order.currency !== "USD" || data.amountCents !== order.totalCents) {
          throw new CheckoutError(
            "The payment must match the full order balance.",
            409,
            "INVALID_PAYMENT_AMOUNT",
          );
        }

        // ----------------------------------
        // Prevent reuse of external references
        // ----------------------------------

        if (data.externalReference) {
          const duplicate = await tx.payment.findFirst({
            where: {
              provider: "MANUAL",
              method: data.method,
              externalReference: { equals: data.externalReference, mode: "insensitive" },
              status: "SUCCEEDED",
              isLiveMode: !environment.isTest,
            },
          });

          if (duplicate) {
            throw new CheckoutError(
              "This payment reference has already been recorded.",
              409,
              "DUPLICATE_PAYMENT_REFERENCE",
            );
          }
        }

        await validateOrderFulfillment(tx, order);

        const paidAt = new Date();

        // ----------------------------------
        // Record received payment
        // ----------------------------------

        const payment = await tx.payment.create({
          data: {
            orderId: order.id,

            provider: "MANUAL",
            method: data.method,
            status: "SUCCEEDED",

            currency: order.currency,
            amountCents: data.amountCents,
            refundedCents: 0,

            idempotencyKey: data.idempotencyKey,

            externalReference: data.externalReference ?? null,

            recordedById: staff.id,

            isLiveMode: !environment.isTest,

            paidAt,

            metadata: {
              requestHash,
              isTest: environment.isTest,
              notes: data.notes ?? null,
            },
          },
        });

        // ----------------------------------
        // Synchronize all reservations
        // ----------------------------------

        const completedOrder = await fulfillPaidOrder(tx, order, paidAt);

        return {
          payment,
          order: completedOrder,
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
      throw new CheckoutError(
        "Payment processing conflict. Retry with the same request ID.",
        409,
        "PAYMENT_CONFLICT",
      );
    }

    throw error;
  }
};
