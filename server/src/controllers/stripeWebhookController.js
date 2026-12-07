import {
  verifyStripeWebhook,
  retrieveStripeCheckoutSession,
} from "../services/stripeService.js";

import { fulfillStripePayment } from "../services/stripeFulfillmentService.js";

import { reconcileExpiredSession } from "../services/stripeExpirationService.js";

export async function handleStripeWebhook(req, res) {
  let event;

  try {
    event = verifyStripeWebhook(req.body, req.headers["stripe-signature"]);
  } catch {
    return res.status(400).json({
      success: false,
      message: "Invalid Stripe webhook.",
    });
  }

  if (event.livemode !== false) {
    return res.status(400).json({
      success: false,
      message: "Live payments are disabled.",
    });
  }

  try {
    const object = event.data.object;

    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = await retrieveStripeCheckoutSession(object.id);

        if (session.payment_status === "paid") {
          await fulfillStripePayment(session);
        }

        break;
      }

      case "checkout.session.expired": {
        await reconcileExpiredSession(object.id);
        break;
      }

      case "checkout.session.async_payment_failed": {
        // Do not release a reservation until Stripe
        // confirms that payment cannot be collected.
        console.warn("[Stripe] Payment requires review:", event.id);

        return res.status(503).json({
          success: false,
          message: "Payment reconciliation required.",
        });
      }

      default:
        break;
    }

    return res.status(200).json({
      received: true,
    });
  } catch (error) {
    console.error("[Stripe Webhook]", event.id, error.code || error.name);

    return res.status(500).json({
      success: false,
      message: "Payment processing failed.",
    });
  }
}
