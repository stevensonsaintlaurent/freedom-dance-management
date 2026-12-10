import { Router } from "express";

import { createManualPayment } from "../controllers/paymentController.js";

import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.post(
  "/manual",
  requireAuth,
  requireRole("ADMIN", "MANAGER"),
  createManualPayment,
);

export default router;
