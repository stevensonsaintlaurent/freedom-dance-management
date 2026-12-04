import prisma from "../lib/prisma.js";

import {
  summarizeEntitlement,
} from "./membershipEntitlementService.js";

export const getCustomerMemberships = async (userId) => {
  const now = new Date();

  const memberships =
    await prisma.membershipSubscription.findMany({
      where: {
        OR: [
          { userId },
          {
            participants: {
              some: {
                userId,
                status: {
                  in: ["ACTIVE", "PENDING"],
                },
              },
            },
          },
        ],
      },

      include: {
        participants: {
          where: { userId },
        },

        entitlements: {
          where: {
            OR: [
              { scope: "SHARED" },
              {
                participant: {
                  userId,
                },
              },
            ],
          },
        },
      },

      orderBy: { createdAt: "desc" },
      take: 100,
    });

  return memberships.map((membership) => {
    const participant = membership.participants[0];

    const accessActive =
      membership.status === "ACTIVE" &&
      membership.startsAt !== null &&
      membership.startsAt <= now &&
      membership.currentPeriodEnd !== null &&
      membership.currentPeriodEnd > now &&
      (
        membership.expiresAt === null ||
        membership.expiresAt > now
      ) &&
      participant?.status === "ACTIVE" &&
      participant.accessStartsAt !== null &&
      participant.accessStartsAt <= now &&
      (
        participant.accessEndsAt === null ||
        participant.accessEndsAt > now
      );

    return {
      id: membership.id,
      reference: membership.reference,
      planId: membership.planId,
      planName: membership.planName,
      status: membership.status,
      priceCents: membership.priceCents,
      currency: membership.currency,
      billingInterval: membership.billingInterval,
      startsAt: membership.startsAt,
      expiresAt: membership.expiresAt,
      currentPeriodStart: membership.currentPeriodStart,
      currentPeriodEnd: membership.currentPeriodEnd,
      autoRenew: membership.autoRenew,
      accessActive,
      participantRole: participant?.role ?? null,

      benefits: accessActive
        ? membership.entitlements.map((item) =>
            summarizeEntitlement(item, now)
          )
        : [],
    };
  });
};

export const listManagedMemberships = async ({
  page,
  limit,
  status,
}) => {
  const where = status ? { status } : {};

  const [memberships, total] = await prisma.$transaction([
    prisma.membershipSubscription.findMany({
      where,

      select: {
        id: true,
        reference: true,
        planName: true,
        status: true,
        priceCents: true,
        currency: true,
        startsAt: true,
        expiresAt: true,
        currentPeriodEnd: true,
        autoRenew: true,
        createdAt: true,

        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },

        _count: {
          select: {
            participants: true,
            entitlements: true,
          },
        },
      },

      orderBy: [
        { createdAt: "desc" },
        { id: "desc" },
      ],

      skip: (page - 1) * limit,
      take: limit,
    }),

    prisma.membershipSubscription.count({ where }),
  ]);

  return {
    memberships,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};
