import { recordManualPayment } from "../services/paymentService.js";

import { CheckoutError } from "../services/checkoutPricingService.js";

import { manualPaymentSchema } from "../validators/paymentValidator.js";

// ==========================================
// POST /api/payments/manual
// ==========================================

export const createManualPayment = async (req, res) => {
  try {
    const parsed = manualPaymentSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment information.",

        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const result = await recordManualPayment(
      parsed.data,
      req.user?.id ?? req.user?.userId,
    );

    const { payment, order } = result;

    return res.status(result.reused ? 200 : 201).json({
      success: true,
      reused: result.reused,

      message: result.reused
        ? "Existing payment retrieved."
        : "Payment recorded successfully.",

      payment: {
        id: payment.id,
        reference: payment.reference,
        provider: payment.provider,
        method: payment.method,
        status: payment.status,
        amountCents: payment.amountCents,
        currency: payment.currency,
        paidAt: payment.paidAt,
        isLiveMode: payment.isLiveMode,
      },

      order: {
        id: order.id,
        reference: order.reference,
        status: order.status,
        paymentStatus: order.paymentStatus,
        totalCents: order.totalCents,
        paidCents: order.paidCents,
        paidAt: order.paidAt,
        completedAt: order.completedAt,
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

    console.error("Manual payment error:", error.code || error.name);

    return res.status(500).json({
      success: false,
      message: "Unable to record payment.",
    });
  }
};
