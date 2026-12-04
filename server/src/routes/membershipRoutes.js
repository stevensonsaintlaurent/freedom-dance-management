import { Router } from "express";

import {
  requireAuth,
  requireRole,
} from "../middleware/authMiddleware.js";

import {
  getMyMemberships,
  getManagedMemberships,
} from "../controllers/membershipController.js";

const router = Router();

router.get(
  "/me",
  requireAuth,
  getMyMemberships
);

router.get(
  "/manage",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  getManagedMemberships
);

export default router;
