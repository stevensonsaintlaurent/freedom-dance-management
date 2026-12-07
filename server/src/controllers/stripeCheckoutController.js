import { prepareStripeSession } from "../services/stripeSessionService.js";

export const startStripeCheckout = async (req, res) => {
  const userId = req.user?.id ?? req.user?.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Please sign in to continue.",
    });
  }

  const { orderId } = req.body ?? {};

  if (
    typeof orderId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      orderId,
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  try {
    const checkout = await prepareStripeSession(orderId, userId);

    return res.status(200).json({
      success: true,
      ...checkout,
    });
  } catch (error) {
    console.error("[Stripe Checkout]", error.code || error.name);

    return res.status(409).json({
      success: false,
      message:
        "Unable to initialize payment. Please contact the studio if the problem continues.",
    });
  }
};
