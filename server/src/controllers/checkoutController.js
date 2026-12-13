import {
  calculateCheckoutQuote,
  CheckoutError,
} from "../services/checkoutPricingService.js";

import { createCheckoutOrder } from "../services/checkoutService.js";

import {
  checkoutQuoteSchema,
  createCheckoutSchema,
  formatCheckoutValidationErrors,
} from "../validators/checkoutValidator.js";

// ==========================================
// ERROR HANDLING
// ==========================================

const handleCheckoutError = (res, error) => {
  if (error instanceof CheckoutError) {
    return res.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
    });
  }

  console.error("Checkout error:", {code:error.code, name:error.name});

  return res.status(500).json({
    success: false,
    code: "CHECKOUT_INTERNAL_ERROR",
    message: "Order creation failed. Retry the same request or contact the studio.",
  });
};

// ==========================================
// PUBLIC ORDER RESPONSE
// ==========================================

const serializeOrder = (order) => ({
  id: order.id,
  reference: order.reference,
  status: order.status,
  paymentStatus: order.paymentStatus,
  paymentMethod: order.paymentMethod,
  currency: order.currency,
  subtotalCents: order.subtotalCents,
  discountCents: order.discountCents,
  taxCents: order.taxCents,
  totalCents: order.totalCents,
  paidCents: order.paidCents,
  refundedCents: order.refundedCents,
  createdAt: order.createdAt,

  items: order.items.map((item) => ({
    id: item.id,
    type: item.type,
    productId: item.productId,
    title: item.title,
    quantity: item.quantity,
    unitPriceCents: item.unitPriceCents,
    totalCents: item.totalCents,
    serviceDate: item.serviceDate,
    startsAt: item.startsAt,
    endsAt: item.endsAt,
    status: item.status,

    booking: item.weeklyClassBooking
      ? {
          id: item.weeklyClassBooking.id,
          reference: item.weeklyClassBooking.bookingReference,
          status: item.weeklyClassBooking.status,
        }
      : null,
  })),
});

// ==========================================
// POST /api/checkout/quote
// ==========================================

export const getCheckoutQuote = async (req, res) => {
  try {
    const parsed = checkoutQuoteSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid checkout cart.",
        errors: formatCheckoutValidationErrors(parsed.error),
      });
    }

    const quote = await calculateCheckoutQuote(parsed.data.items);

    return res.status(200).json({
      success: true,
      quote,
    });
  } catch (error) {
    return handleCheckoutError(res, error);
  }
};

// ==========================================
// POST /api/checkout
// ==========================================

export const createCheckout = async (req, res) => {
  try {
    const parsed = createCheckoutSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid checkout request.",
        errors: formatCheckoutValidationErrors(parsed.error),
      });
    }

    const result = await createCheckoutOrder(
      parsed.data,
      req.user?.id ?? req.user?.userId ?? null,
    );

    return res.status(result.reused ? 200 : 201).json({
      success: true,
      reused: result.reused,

      message: result.reused
        ? "Your existing order was retrieved."
        : "Your order has been created successfully.",

      order: serializeOrder(result.order),
    });
  } catch (error) {
    return handleCheckoutError(res, error);
  }
};
