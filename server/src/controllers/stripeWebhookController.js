import {
  verifyStripeWebhook,
  retrieveStripeCheckoutSession,
} from "../services/stripeService.js";

import {
  fulfillStripePayment,
} from "../services/stripeFulfillmentService.js";

import {
  reconcileExpiredSession,
} from "../services/stripeExpirationService.js";

import {
  claimStripeWebhookEvent,
  completeStripeWebhookEvent,
  failStripeWebhookEvent,
} from "../services/stripeWebhookEventService.js";

export async function handleStripeWebhook(req, res) {
  let event;
  let claim;

  try {
    event = verifyStripeWebhook(
      req.body,
      req.headers["stripe-signature"]
    );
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
    claim = await claimStripeWebhookEvent(event);

    if (claim.state === "ALREADY_PROCESSED") {
      return res.status(200).json({
        received: true,
        duplicate: true,
      });
    }

    if (claim.state === "BUSY") {
      return res.status(503).json({
        success: false,
        message: "Webhook processing in progress.",
      });
    }

    const object = event.data.object;
    let ignored = false;

    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session =
          await retrieveStripeCheckoutSession(object.id);

        if (session.payment_status === "paid") {
          await fulfillStripePayment(session);
        } else if (
          event.type === "checkout.session.async_payment_succeeded"
        ) {
          throw new Error("Stripe payment requires reconciliation.");
        }

        break;
      }

      case "checkout.session.expired": {
        await reconcileExpiredSession(object.id);
        break;
      }

      case "checkout.session.async_payment_failed": {
        const error = new Error(
          "Payment reconciliation required."
        );

        error.code = "ASYNC_PAYMENT_REVIEW_REQUIRED";

        throw error;
      }

      default:
        ignored = true;
        break;
    }

    await completeStripeWebhookEvent(claim, ignored);

    return res.status(200).json({
      received: true,
    });

  } catch (error) {
    if (claim?.state === "CLAIMED") {
      try {
        await failStripeWebhookEvent(claim, error);
      } catch (trackingError) {
        console.error(
          "[Stripe Webhook Tracking]",
          event.id,
          trackingError.code || trackingError.name
        );
      }
    }

    console.error(
      "[Stripe Webhook]",
      event.id,
      error.code || error.name
    );

    return res.status(
      error.code === "ASYNC_PAYMENT_REVIEW_REQUIRED"
        ? 503
        : 500
    ).json({
      success: false,
      message: "Payment processing requires reconciliation.",
    });
  }
}
