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
    console.error("[Stripe Recovery]", error.code || error.name);

    return res.status(409).json({
      success: false,
      message:
        "Payment could not be verified. Please retry or contact the studio.",
    });
  }
}
