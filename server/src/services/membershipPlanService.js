import prisma from "../lib/prisma.js";
import { CheckoutError } from "./checkoutPricingService.js";

export const membershipPlanSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  type: true,
  priceCents: true,
  currency: true,
  billingInterval: true,
  commitmentMonths: true,
  validityDays: true,
  unlimitedClasses: true,
  classesPerPeriod: true,
  classesPerWeek: true,
  privateLessonMinutesPerPeriod: true,
  studioMinutesPerWeek: true,
  maxMembers: true,
  benefits: true,
  autoRenewAvailable: true,
  isActive: true,
  isPublic: true,
  featured: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
};

export const listMembershipPlans = async ({
  publicOnly = true,
} = {}) => {
  return prisma.membershipPlan.findMany({
    where: publicOnly
      ? { isActive: true, isPublic: true }
      : {},

    select: membershipPlanSelect,

    orderBy: [
      { sortOrder: "asc" },
      { name: "asc" },
      { id: "asc" },
    ],
  });
};

export const getPublicMembershipPlan = async (slug) => {
  const plan = await prisma.membershipPlan.findFirst({
    where: {
      slug,
      isActive: true,
      isPublic: true,
    },

    select: membershipPlanSelect,
  });

  if (!plan) {
    throw new CheckoutError(
      "Membership plan not found.",
      404,
      "PLAN_NOT_FOUND"
    );
  }

  return plan;
};

export const createMembershipPlan = async (data) => {
  return prisma.membershipPlan.create({
    data: {
      ...data,
      currency: "USD",
    },
    select: membershipPlanSelect,
  });
};

export const updateMembershipPlan = async (id, data) => {
  return prisma.membershipPlan.update({
    where: { id },

    data: {
      ...data,
      currency: "USD",
    },

    select: membershipPlanSelect,
  });
};

export const updateMembershipVisibility = async (id, data) => {
  return prisma.membershipPlan.update({
    where: { id },

    data: {
      isActive: data.isActive,
      isPublic: data.isPublic,
    },

    select: membershipPlanSelect,
  });
};
