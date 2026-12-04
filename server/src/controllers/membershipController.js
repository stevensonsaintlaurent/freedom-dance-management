import {
  getCustomerMemberships,
  listManagedMemberships,
} from "../services/membershipAccessService.js";

import {
  membershipListSchema,
  formatMembershipErrors,
} from "../validators/membershipValidator.js";

export const getMyMemberships = async (req, res) => {
  try {
    const userId = req.user?.id ?? req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const memberships = await getCustomerMemberships(userId);

    return res.json({
      success: true,
      count: memberships.length,
      memberships,
    });
  } catch (error) {
    console.error("Customer membership error:", error.code || error.name);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve memberships.",
    });
  }
};

export const getManagedMemberships = async (req, res) => {
  try {
    const parsed = membershipListSchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        errors: formatMembershipErrors(parsed.error),
      });
    }

    const result = await listManagedMemberships(parsed.data);

    return res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Membership management error:", error.code || error.name);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve memberships.",
    });
  }
};
