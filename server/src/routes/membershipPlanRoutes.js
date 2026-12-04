import { Router } from "express";

import {
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

import {
  getPublicPlans,
  getPublicPlan,
  getManagedPlans,
  createPlan,
  replacePlan,
  changePlanVisibility,
} from "../controllers/membershipPlanController.js";

const router = Router();

const staff = [
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
];

router.get("/manage", ...staff, getManagedPlans);

router.post("/manage", ...staff, createPlan);

router.put("/manage/:id", ...staff, replacePlan);

router.patch(
  "/manage/:id/visibility",
  ...staff,
  changePlanVisibility
);

router.get("/", getPublicPlans);

router.get("/:slug", getPublicPlan);

export default router;
