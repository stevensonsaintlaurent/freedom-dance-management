import {
  membershipPlanSchema,
  membershipIdSchema,
  membershipVisibilitySchema,
  formatMembershipErrors,
} from "../validators/membershipValidator.js";

import {
  listMembershipPlans,
  getPublicMembershipPlan,
  createMembershipPlan,
  updateMembershipPlan,
  updateMembershipVisibility,
} from "../services/membershipPlanService.js";

import { CheckoutError } from "../services/checkoutPricingService.js";

const handleError = (res, error) => {
  if (error instanceof CheckoutError) {
    return res.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
    });
  }

  if (error.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: "A plan with this slug already exists.",
    });
  }

  if (error.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Membership plan not found.",
    });
  }

  console.error("Membership plan error:", error.code || error.name);

  return res.status(500).json({
    success: false,
    message: "Unable to process membership plan.",
  });
};

const invalid = (res, error) =>
  res.status(400).json({
    success: false,
    message: "Invalid membership plan information.",
    errors: formatMembershipErrors(error),
  });

export const getPublicPlans = async (req, res) => {
  try {
    const plans = await listMembershipPlans();

    return res.json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getPublicPlan = async (req, res) => {
  try {
    const plan = await getPublicMembershipPlan(req.params.slug);

    return res.json({
      success: true,
      plan,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getManagedPlans = async (req, res) => {
  try {
    const plans = await listMembershipPlans({
      publicOnly: false,
    });

    return res.json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createPlan = async (req, res) => {
  try {
    const parsed = membershipPlanSchema.safeParse(req.body);

    if (!parsed.success) {
      return invalid(res, parsed.error);
    }

    const plan = await createMembershipPlan(parsed.data);

    return res.status(201).json({
      success: true,
      plan,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const replacePlan = async (req, res) => {
  try {
    const id = membershipIdSchema.safeParse(req.params.id);
    const parsed = membershipPlanSchema.safeParse(req.body);

    if (!id.success) return invalid(res, id.error);
    if (!parsed.success) return invalid(res, parsed.error);

    const plan = await updateMembershipPlan(
      id.data,
      parsed.data
    );

    return res.json({
      success: true,
      plan,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const changePlanVisibility = async (req, res) => {
  try {
    const id = membershipIdSchema.safeParse(req.params.id);

    const parsed =
      membershipVisibilitySchema.safeParse(req.body);

    if (!id.success) return invalid(res, id.error);
    if (!parsed.success) return invalid(res, parsed.error);

    const plan = await updateMembershipVisibility(
      id.data,
      parsed.data
    );

    return res.json({
      success: true,
      plan,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
