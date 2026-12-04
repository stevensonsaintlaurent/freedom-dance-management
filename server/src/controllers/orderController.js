import prisma from "../lib/prisma.js";
import { z } from "zod";
import { cancelOrder } from "../services/orderService.js";

import { CheckoutError } from "../services/checkoutPricingService.js";

// ==========================================
// ORDER FILTERS
// ==========================================

const orderFilterSchema = z.object({
  status: z
    .enum([
      "PENDING",
      "PROCESSING",
      "COMPLETED",
      "CANCELLED",
      "EXPIRED",
      "REQUIRES_REVIEW",
    ])
    .optional(),

  paymentStatus: z
    .enum([
      "UNPAID",
      "PROCESSING",
      "PARTIALLY_PAID",
      "PAID",
      "FAILED",
      "PARTIALLY_REFUNDED",
      "REFUNDED",
    ])
    .optional(),

  search: z.string().trim().max(150).optional(),

  page: z.coerce.number().int().min(1).max(10000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ==========================================
// ORDER SELECTION
// ==========================================

const orderSelect = {
  id: true,
  reference: true,
  userId: true,

  guestFirstName: true,
  guestLastName: true,
  guestEmail: true,
  guestPhone: true,

  status: true,
  paymentStatus: true,
  paymentMethod: true,

  currency: true,
  subtotalCents: true,
  discountCents: true,
  taxCents: true,
  totalCents: true,
  paidCents: true,
  refundedCents: true,

  createdAt: true,
  updatedAt: true,
  paidAt: true,
  completedAt: true,
  cancelledAt: true,

  items: {
    select: {
      id: true,
      type: true,
      title: true,
      productId: true,
      quantity: true,
      unitPriceCents: true,
      totalCents: true,
      status: true,
      serviceDate: true,
      startsAt: true,
      endsAt: true,

      weeklyClassBooking: {
        select: {
          id: true,
          bookingReference: true,
          status: true,
          paidAt: true,
        },
      },
    },
  },

  payments: {
    select: {
      id: true,
      reference: true,
      provider: true,
      method: true,
      status: true,
      currency: true,
      amountCents: true,
      refundedCents: true,
      paidAt: true,
      createdAt: true,
      isLiveMode: true,
    },
  },
};

// ==========================================
// GET /api/orders
// ==========================================

export const getOrders = async (req, res) => {
  try {
    const parsed = orderFilterSchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid order filters.",
      });
    }

    const { status, paymentStatus, search, page, limit } = parsed.data;

    const where = {};

    if (status) {
      where.status = status;
    }

    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }

    if (search) {
      where.OR = [
        {
          reference: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          guestEmail: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          guestFirstName: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          guestLastName: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [orders, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        select: orderSelect,

        orderBy: [{ createdAt: "desc" }, { id: "desc" }],

        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.order.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error.code || error.name);

    return res.status(500).json({
      success: false,
      message: "Unable to load orders.",
    });
  }
};

// ==========================================
// GET /api/orders/:id
// ==========================================

export const getOrderById = async (req, res) => {
  try {
    const parsed = z.string().uuid().safeParse(req.params.id);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await prisma.order.findUnique({
      where: {
        id: parsed.data,
      },
      select: orderSelect,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order error:", error.code || error.name);

    return res.status(500).json({
      success: false,
      message: "Unable to load order.",
    });
  }
};

export const cancelOrderById = async (req, res) => {
  try {
    const parsed = z.string().uuid().safeParse(req.params.id);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const result = await cancelOrder(
      parsed.data,
      req.user?.id ?? req.user?.userId,
    );

    return res.status(200).json({
      success: true,
      reused: result.reused,

      message: result.reused
        ? "Order was already cancelled."
        : "Order cancelled successfully.",

      order: {
        id: result.order.id,
        reference: result.order.reference,
        status: result.order.status,
        paymentStatus: result.order.paymentStatus,
        cancelledAt: result.order.cancelledAt,
      },
    });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return res.status(error.statusCode).json({
        success: false,
        code: error.code,
        message: error.message,
      });
    }

    console.error("Cancel order error:", error.code || error.name);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel order.",
    });
  }
};
