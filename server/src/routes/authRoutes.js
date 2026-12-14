import { rateLimit as recoveryRateLimit } from "express-rate-limit";

import {
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import { Router } from "express";

import {
  register,
  login,
  getMe,
  logout,
} from "../controllers/authController.js";

import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.get("/me", requireAuth, getMe);

// Logout is idempotent: also clears invalid cookies
router.post("/logout", logout);

const forgotPasswordLimiter = recoveryRateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many recovery requests. Try again later.",
  },
});

const resetPasswordLimiter = recoveryRateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many reset attempts. Try again later.",
  },
});

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  forgotPassword
);

router.post(
  "/reset-password",
  resetPasswordLimiter,
  resetPassword
);

export default router;
