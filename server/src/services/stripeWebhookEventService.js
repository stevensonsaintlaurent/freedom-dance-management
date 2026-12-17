import { randomUUID } from "node:crypto";
import prisma from "../lib/prisma.js";

const LOCK_DURATION_MS = 5 * 60 * 1000;

export async function claimStripeWebhookEvent(event) {
  const now = new Date();
  const lockToken = randomUUID();

  const identity = {
    provider: "STRIPE",
    isLiveMode: event.livemode,
    providerEventId: event.id,
  };

  let record;

  try {
    record = await prisma.paymentWebhookEvent.upsert({
      where: {
        provider_isLiveMode_providerEventId: identity,
      },
      create: {
        ...identity,
        eventType: event.type,
        apiVersion: event.api_version ?? null,
        providerObjectId: event.data?.object?.id ?? null,
        providerCreatedAt: new Date(event.created * 1000),
        payload: {
          id: event.id,
          type: event.type,
          livemode: event.livemode,
          created: event.created,
          objectId: event.data?.object?.id ?? null,
        },
        status: "PENDING",
      },
      update: {},
    });
  } catch (error) {
    if (error.code !== "P2002") throw error;

    record = await prisma.paymentWebhookEvent.findUniqueOrThrow({
      where: {
        provider_isLiveMode_providerEventId: identity,
      },
    });
  }

  if (["PROCESSED", "IGNORED"].includes(record.status)) {
    return {
      state: "ALREADY_PROCESSED",
      id: record.id,
    };
  }

  const claimed = await prisma.paymentWebhookEvent.updateMany({
    where: {
      id: record.id,
      OR: [
        {
          status: {
            in: ["PENDING", "FAILED"],
          },
        },
        {
          status: "PROCESSING",
          lockedUntil: {
            lte: now,
          },
        },
      ],
    },
    data: {
      status: "PROCESSING",
      attemptCount: {
        increment: 1,
      },
      lockToken,
      lockedUntil: new Date(
        now.getTime() + LOCK_DURATION_MS
      ),
      nextAttemptAt: null,
      lastError: null,
      failedAt: null,
    },
  });

  if (claimed.count !== 1) {
    const current =
      await prisma.paymentWebhookEvent.findUniqueOrThrow({
        where: { id: record.id },
      });

    return {
      state: ["PROCESSED", "IGNORED"].includes(current.status)
        ? "ALREADY_PROCESSED"
        : "BUSY",
      id: record.id,
    };
  }

  return {
    state: "CLAIMED",
    id: record.id,
    lockToken,
  };
}

export async function completeStripeWebhookEvent(
  claim,
  ignored = false
) {
  const result = await prisma.paymentWebhookEvent.updateMany({
    where: {
      id: claim.id,
      lockToken: claim.lockToken,
      status: "PROCESSING",
    },
    data: {
      status: ignored ? "IGNORED" : "PROCESSED",
      processedAt: new Date(),
      lockedUntil: null,
      lockToken: null,
      nextAttemptAt: null,
      lastError: null,
      failedAt: null,
    },
  });

  if (result.count !== 1) {
    throw new Error("Webhook processing lock lost.");
  }
}

export async function failStripeWebhookEvent(claim, error) {
  await prisma.paymentWebhookEvent.updateMany({
    where: {
      id: claim.id,
      lockToken: claim.lockToken,
      status: "PROCESSING",
    },
    data: {
      status: "FAILED",
      failedAt: new Date(),
      lastError: String(
        error?.code || error?.name || "Webhook processing failed"
      ).slice(0, 500),
      lockedUntil: null,
      lockToken: null,
    },
  });
}
