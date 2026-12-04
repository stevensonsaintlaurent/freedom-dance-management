import { z } from "zod";

const positiveInteger = z.number().int().positive();

export const membershipPlanSchema = z.object({
  slug: z.string().trim().min(3).max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),

  name: z.string().trim().min(2).max(120),

  description: z.string().trim().max(2000).nullable().default(null),

  type: z.enum([
    "INDIVIDUAL",
    "COUPLE",
    "INSTRUCTOR",
    "OTHER",
  ]).default("INDIVIDUAL"),

  priceCents: z.number().int().min(0).max(10000000),

  billingInterval: z.enum([
    "WEEKLY",
    "MONTHLY",
    "QUARTERLY",
    "YEARLY",
    "ONE_TIME",
  ]).default("MONTHLY"),

  commitmentMonths: positiveInteger.max(36).nullable().default(null),

  validityDays: positiveInteger.max(1095).nullable().default(null),

  unlimitedClasses: z.boolean().default(false),

  classesPerPeriod: positiveInteger.max(1000).nullable().default(null),

  classesPerWeek: positiveInteger.max(100).nullable().default(null),

  privateLessonMinutesPerPeriod:
    z.number().int().min(0).max(10000).default(0),

  studioMinutesPerWeek:
    z.number().int().min(0).max(10080).default(0),

  maxMembers: positiveInteger.max(10).default(1),

  benefits: z.array(
    z.string().trim().min(1).max(300)
  ).max(30).default([]),

  autoRenewAvailable: z.boolean().default(false),

  isActive: z.boolean().default(true),

  isPublic: z.boolean().default(false),

  featured: z.boolean().default(false),

  sortOrder: z.number().int().min(0).max(10000).default(0),

}).strict().superRefine((plan, context) => {

  const issue = (field, message) => {
    context.addIssue({
      code: "custom",
      path: [field],
      message,
    });
  };

  if (plan.type === "COUPLE" && plan.maxMembers !== 2) {
    issue("maxMembers", "Couples plans require two participants.");
  }

  if (
    ["INDIVIDUAL", "INSTRUCTOR"].includes(plan.type) &&
    plan.maxMembers !== 1
  ) {
    issue("maxMembers", "This plan requires one participant.");
  }

  if (
    plan.unlimitedClasses &&
    (plan.classesPerPeriod || plan.classesPerWeek)
  ) {
    issue("unlimitedClasses", "Unlimited classes cannot have class limits.");
  }

  if (
    plan.billingInterval === "ONE_TIME" &&
    !plan.validityDays
  ) {
    issue("validityDays", "One-time plans require a validity period.");
  }

  if (
    plan.billingInterval === "ONE_TIME" &&
    plan.autoRenewAvailable
  ) {
    issue("autoRenewAvailable", "One-time plans cannot automatically renew.");
  }
});

export const membershipIdSchema = z.string().uuid();

export const membershipVisibilitySchema = z.object({
  isActive: z.boolean(),
  isPublic: z.boolean(),
}).strict();

export const membershipListSchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),

  status: z.enum([
    "PENDING",
    "TRIALING",
    "ACTIVE",
    "PAST_DUE",
    "PAUSED",
    "CANCELLED",
    "EXPIRED",
    "REQUIRES_REVIEW",
  ]).optional(),
}).strict();

export const formatMembershipErrors = (error) =>
  error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
