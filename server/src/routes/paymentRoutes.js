import { Router } from "express";

import { createManualPayment } from "../controllers/paymentController.js";

import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN", "MANAGER"));

router.post("/manual", createManualPayment);

export default router;
