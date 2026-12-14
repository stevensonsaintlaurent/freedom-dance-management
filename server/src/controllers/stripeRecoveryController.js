import { recoverStripeCheckout } from "../services/stripeRecoveryService.js";

export async function verifyCheckoutPayment(req, res) {
  const userId = req.user?.id ?? req.user?.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Please sign in.",
    });
  }

  const sessionId = req.body?.sessionId;

  if (
    typeof sessionId !== "string" ||
    !/^cs_test_[a-zA-Z0-9]+$/.test(sessionId) ||
    sessionId.length > 255
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid checkout session.",
    });
  }

  try {
    const result = await recoverStripeCheckout(sessionId, userId);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("[Stripe Recovery]", {
      name: error.name,
      code: error.code,
      type: error.type,
      message: String(error.message || "")
        .replace(/(?:sk|rk|pk)_(?:test|live)_[A-Za-z0-9_]+|whsec_[A-Za-z0-9_]+|cs_(?:test|live)_[A-Za-z0-9_]+/g, "[REDACTED]")
        .slice(0, 500)
    });

    return res.status(409).json({
      success: false,
      message:
        "Payment could not be verified. Please retry or contact the studio.",
    });
  }
}
