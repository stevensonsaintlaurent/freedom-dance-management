import express from "express";

import {
  getPublicEvents,
  getPublicEventBySlug,
  getManagerEvents,
  getManagerEventById,
  createEvent,
  updateEvent,
} from "../controllers/eventController.js";

import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// MANAGER / ADMIN - GET ALL EVENTS
// ==========================================

router.get(
  "/manage",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  getManagerEvents,
);

// ==========================================
// MANAGER / ADMIN - GET INDIVIDUAL EVENT
// ==========================================

router.get(
  "/manage/:id",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  getManagerEventById,
);

// ==========================================
// MANAGER / ADMIN - UPDATE EVENT
// ==========================================

router.patch(
  "/manage/:id",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  updateEvent,
);

// ==========================================
// MANAGER / ADMIN - CREATE EVENT
// ==========================================

router.post("/", requireAuth, requireRole("MANAGER", "ADMIN"), createEvent);

// ==========================================
// PUBLIC - GET ALL EVENTS
// ==========================================

router.get("/", getPublicEvents);

// ==========================================
// PUBLIC - GET EVENT BY SLUG
// ==========================================

router.get("/:slug", getPublicEventBySlug);

export default router;
