import express from "express";

import {
  getPublicEvents,
  getPublicEventBySlug,
  getManagerEvents,
  getManagerEventById,
  createEvent,
  updateEvent,
} from "../controllers/eventController.js";

import {
  getEventSessions,
  createEventSession,
  updateEventSession,
} from "../controllers/eventSessionController.js";

import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// MANAGER - GET ALL EVENTS
// ==========================================

router.get(
  "/manage",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  getManagerEvents,
);

// ==========================================
// MANAGER - EVENT SESSION MANAGEMENT
// ==========================================

// Get all sessions belonging to an event.

router.get(
  "/manage/:id/sessions",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  getEventSessions,
);

// Create a new event session.

router.post(
  "/manage/:id/sessions",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  createEventSession,
);

// Update or deactivate an existing session.

router.patch(
  "/manage/:id/sessions/:sessionId",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  updateEventSession,
);

// ==========================================
// MANAGER - GET INDIVIDUAL EVENT
// ==========================================

router.get(
  "/manage/:id",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  getManagerEventById,
);

// ==========================================
// MANAGER - UPDATE EVENT
// ==========================================

router.patch(
  "/manage/:id",
  requireAuth,
  requireRole("MANAGER", "ADMIN"),
  updateEvent,
);

// ==========================================
// MANAGER - CREATE EVENT
// ==========================================

router.post("/", requireAuth, requireRole("MANAGER", "ADMIN"), createEvent);

// ==========================================
// PUBLIC - GET UPCOMING EVENTS
// ==========================================

router.get("/", getPublicEvents);

// ==========================================
// PUBLIC - GET EVENT DETAILS
// ==========================================

router.get("/:slug", getPublicEventBySlug);

export default router;
