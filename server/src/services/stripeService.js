import Stripe from "stripe";
import environment from "../config/env.js";

import {
  checkoutParameters,
  verifyPaidSession,
} from "./stripeCheckoutContract.js";

let stripeClient;

export const getStripeClient = () => {
  if (
    !environment.isTest || !environment.stripeSandbox ||
    !environment.paymentsEnabled ||
    process.env.STRIPE_ENABLED !== "true"
  ) {
    throw new Error("Stripe payments are disabled.");
  }

  const key = process.env.STRIPE_SECRET_KEY?.trim();

  if (!key?.startsWith("sk_test_")) {
    throw new Error("Only Stripe sandbox payments are currently supported.");
  }

  stripeClient ??= new Stripe(key);

  return stripeClient;
};

export const createStripeCheckoutSession = async (order, embedded = false) => {
  const stripe = getStripeClient();

  const parameters = checkoutParameters(order, environment.clientUrl, embedded);

  return stripe.checkout.sessions.create(parameters, {
    idempotencyKey: `fds-checkout-${order.id}`,
  });
};

export const retrieveStripeCheckoutSession = async (sessionId) => {
  if (typeof sessionId !== "string" || !sessionId.startsWith("cs_test_")) {
    throw new Error("Invalid Stripe sandbox session.");
  }

  return getStripeClient().checkout.sessions.retrieve(sessionId);
};

export const verifyStripeWebhook = (body, signature) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secret || !signature || !Buffer.isBuffer(body)) {
    throw new Error("Invalid Stripe webhook configuration.");
  }

  return getStripeClient().webhooks.constructEvent(body, signature, secret);
};

export { verifyPaidSession };
