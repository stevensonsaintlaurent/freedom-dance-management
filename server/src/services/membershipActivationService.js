import environment from "../config/env.js";
import { queueMembershipEmails } from "./customerEmailService.js";

import { CheckoutError } from "./checkoutPricingService.js";
import { periodEnd } from "./membershipPeriodService.js";
import { allocateMembershipBenefits } from "./membershipEntitlementService.js";

export async function validateMembershipFulfillment(tx, order, item) {
  const user =
    order.userId &&
    (await tx.user.findUnique({
      where: { id: order.userId },
    }));

  if (
    !user?.isActive ||
    !item.productId ||
    !item.metadata ||
    item.totalCents <= 0
  ) {
    throw new CheckoutError(
      "Invalid membership reservation",
      409,
      "INVALID_MEMBERSHIP",
    );
  }

  const plan = await tx.membershipPlan.findUnique({
    where: { id: item.productId },
  });

  if (!plan?.isActive) {
    throw new CheckoutError(
      "Membership unavailable",
      409,
      "MEMBERSHIP_NOT_AVAILABLE",
    );
  }

  const existing = await tx.membershipSubscription.findFirst({
    where: {
      userId: user.id,
      planId: plan.id,
      OR: [
        {
          status: {
            in: ["PENDING", "PAST_DUE", "PAUSED", "REQUIRES_REVIEW"],
          },
        },
        {
          status: {
            in: ["ACTIVE", "TRIALING"],
          },
          OR: [
            { currentPeriodEnd: null },
            {
              currentPeriodEnd: {
                gt: new Date(),
              },
            },
          ],
        },
      ],
    },
  });

  if (existing) {
    throw new CheckoutError(
      "Membership already exists",
      409,
      "MEMBERSHIP_EXISTS",
    );
  }
}

export async function activateMembership(tx, order, item, paidAt) {
  const payments = await tx.payment.findMany({
    where: {
      orderId: order.id,
      status: "SUCCEEDED",
    },
  });

  if (payments.length !== 1) {
    throw new CheckoutError(
      "Membership payment requires reconciliation.",
      409,
      "INVALID_MEMBERSHIP_PAYMENT",
    );
  }

  const payment = payments[0];

  const expectedProvider =
    order.paymentMethod === "ONLINE" ? "STRIPE" : "MANUAL";

  if (
    payment.provider !== expectedProvider ||
    payment.currency !== order.currency ||
    payment.amountCents !== order.totalCents ||
    payment.amountCents !== item.totalCents ||
    payment.refundedCents !== 0 ||
    (environment.isTest && payment.isLiveMode) ||
    (payment.provider === "STRIPE" && payment.isLiveMode)
  ) {
    throw new CheckoutError(
      "Membership payment does not match the order.",
      409,
      "MEMBERSHIP_PAYMENT_MISMATCH",
    );
  }

  const metadata = item.metadata;
  const end = periodEnd(paidAt, metadata);

  const subscription = await tx.membershipSubscription.create({
    data: {
      userId: order.userId,
      planId: item.productId,
      status: "ACTIVE",

      paymentProvider: payment.provider,
      autoRenew: false,
      isLiveMode: payment.isLiveMode,

      planName: item.title,
      priceCents: item.totalCents,
      currency: order.currency,
      billingInterval: metadata.billingInterval,
      benefitsSnapshot: metadata,

      startsAt: paidAt,
      expiresAt: end,
      currentPeriodStart: paidAt,
      currentPeriodEnd: end,
      lastPaymentAt: paidAt,

      stripeCustomerId: payment.stripeCustomerId || null,

      idempotencyKey: `membership:${item.id}`,
    },
  });

  const participant = await tx.membershipParticipant.create({
    data: {
      subscriptionId: subscription.id,
      userId: order.userId,
      role: "OWNER",
      status: "ACTIVE",
      accessStartsAt: paidAt,
      accessEndsAt: end,
      activatedAt: paidAt,
    },
  });

  await tx.membershipBilling.create({
    data: {
      subscriptionId: subscription.id,
      orderItemId: item.id,
      type: "INITIAL_PURCHASE",
      status: "PAID",

      currency: order.currency,
      subtotalCents: item.subtotalCents,
      discountCents: item.discountCents,
      taxCents: item.taxCents,
      totalCents: item.totalCents,
      paidCents: item.totalCents,

      periodStart: paidAt,
      periodEnd: end,

      provider: payment.provider,
      isLiveMode: payment.isLiveMode,

      idempotencyKey: `billing:${item.id}`,
      paidAt,
    },
  });

  await allocateMembershipBenefits(
    tx,
    subscription,
    participant,
    metadata,
    paidAt,
    end,
  );

  await queueMembershipEmails(tx, order, subscription);

  return subscription;
}
