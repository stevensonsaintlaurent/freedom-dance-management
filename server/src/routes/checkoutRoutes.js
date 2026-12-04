import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  getCheckoutQuote,
  createCheckout,
} from "../controllers/checkoutController.js";

import { optionalAuth } from "../middleware/optionalAuth.js";
const router = Router();

// ==========================================
// REQUEST LIMITS
// ==========================================

const quoteLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many quote requests. Try again shortly.",
  },
});

const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many checkout requests. Try again later.",
  },
});

// ==========================================
// PUBLIC CHECKOUT ROUTES
// ==========================================

router.post("/quote", quoteLimiter, getCheckoutQuote);

router.post("/", checkoutLimiter, optionalAuth, createCheckout);

export default router;
