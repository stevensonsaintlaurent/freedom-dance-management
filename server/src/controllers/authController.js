import { z } from "zod";
import { setTimeout as delay } from "node:timers/promises";

import {
  requestPasswordReset,
  resetPassword as performPasswordReset,
  sendWelcomeEmail,
} from "../services/passwordRecoveryService.js";

import { Prisma } from "@prisma/client";

import { registerSchema, loginSchema } from "../validators/authValidator.js";

import {
  registerUserService,
  loginUserService,
  logoutUserService,
} from "../services/authService.js";

import {
  COOKIE_NAME,
  setSessionCookie,
  clearSessionCookie,
} from "../lib/session.js";

// ================= REGISTER =================

export const register = async (req, res, next) => {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration information",
        errors: zodErrors(result.error),
      });
    }

    const user = await registerUserService(result.data);

    // Email failure must not undo a successful registration.
    void sendWelcomeEmail(user).catch(() => {
      console.error("[Account] Welcome email unavailable.");
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully!",
      user,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    next(error);
  }
};

// ================= LOGIN =================

export const login = async (req, res, next) => {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid login information",
      });
    }

    const session = await loginUserService(result.data);

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    setSessionCookie(res, session.token);

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      user: session.user,
    });
  } catch (error) {
    next(error);
  }
};

// ================= CURRENT USER =================

export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};

// ================= LOGOUT =================

export const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    await logoutUserService(token);

    clearSessionCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Helper for Zod validation errors
const zodErrors = (error) => {
  return error.issues.reduce((errors, issue) => {
    const field = issue.path.join(".");

    if (!errors[field]) {
      errors[field] = [];
    }

    errors[field].push(issue.message);

    return errors;
  }, {});
};


const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(254)
    .transform(value => value.toLowerCase()),
}).strict();

const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
  password: z.string().min(12).max(72)
    .refine(value => Buffer.byteLength(value, "utf8") <= 72),
}).strict();

export const forgotPassword = async (req, res) => {
  res.set("Cache-Control", "no-store");

  const result = forgotPasswordSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid email address.",
    });
  }

  // Keep provider latency outside the public response.
  // Do not reveal whether the account exists.
  void requestPasswordReset(result.data.email).catch(() => {
    console.error("[Account] Recovery request unavailable.");
  });

  await delay(500);

  return res.status(202).json({
    success: true,
    message:
      "If an eligible account exists, password reset instructions will be sent to its email address.",
  });
};

export const resetPassword = async (req, res, next) => {
  res.set("Cache-Control", "no-store");

  const result = resetPasswordSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid reset link or password.",
    });
  }

  try {
    const success = await performPasswordReset(
      result.data.token,
      result.data.password
    );

    if (!success) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset link.",
      });
    }

    clearSessionCookie(res);

    return res.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch {
    // Avoid exposing credentials through error logging.
    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};
