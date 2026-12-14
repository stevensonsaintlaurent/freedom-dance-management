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

export async function findExistingStripeSession(order) {
  const stripe = getStripeClient();

  const account = await stripe.accounts.retrieve();
  const balance = await stripe.balance.retrieve();

  if (
    account.id !== "acct_1UjubUD7qBb469dZ" ||
    balance.livemode !== false
  ) {
    throw new Error("Unexpected Stripe sandbox account.");
  }

  const matches = [];
  let inspected = 0;

  const sessions = stripe.checkout.sessions.list({
    created: {
      gte: Math.floor(order.createdAt.getTime() / 1000) - 60
    },
    limit: 100
  });

  for await (const session of sessions) {
    inspected++;

    if (inspected > 10000) {
      throw new Error("Session search requires manual review.");
    }

    if (
      session.metadata?.orderId === order.id ||
      session.client_reference_id === order.id
    ) {
      matches.push(session);
    }
  }

  if (matches.length > 1) {
    throw new Error("Multiple Stripe sessions require manual review.");
  }

  if (!matches.length) return null;

  const session = matches[0];

  if (
    !session.id.startsWith("cs_test_") ||
    session.livemode !== false ||
    session.mode !== "payment" ||
    session.metadata?.orderId !== order.id ||
    session.client_reference_id !== order.id ||
    session.amount_total !== order.totalCents ||
    session.currency !== "usd"
  ) {
    throw new Error("Recovered session does not match order.");
  }

  return session;
}

export { verifyPaidSession };
