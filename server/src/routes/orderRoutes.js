import { Router } from "express";

import {
  getOrders,
  getOrderById,
  cancelOrderById,
} from "../controllers/orderController.js";

import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireRole("MANAGER", "ADMIN"));

router.get("/", getOrders);

router.get("/:id", getOrderById);

router.patch("/:id/cancel", cancelOrderById);

export default router;
