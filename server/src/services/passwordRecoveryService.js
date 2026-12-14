import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";
import environment from "../config/env.js";
import { sendEmail } from "./emailService.js";

const RESET_DURATION_MS = 30 * 60 * 1000;
const REQUEST_COOLDOWN_MS = 2 * 60 * 1000;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const genericResponse = {
  success: true,
  message:
    "If an eligible account exists, password reset instructions will be sent to its email address.",
};

export function buildAccountEmail({
  firstName,
  heading,
  message,
  buttonLabel,
  url,
}) {
  const safeUrl = escapeHtml(url);

  return {
    html: `
      <div style="background:#f4f4f4;padding:24px;font-family:Arial,sans-serif">
        <div style="max-width:560px;margin:auto;background:#fff;border-radius:12px;overflow:hidden">
          <div style="background:#111;color:#D4AF37;padding:28px;text-align:center">
            <h2>FREEDOM DANCE STUDIO</h2>
            <p>DANCE. CONNECT. GROW.</p>
          </div>
          <div style="padding:30px;color:#222">
            <h1 style="font-size:24px">${escapeHtml(heading)}</h1>
            <p>Hi ${escapeHtml(firstName)},</p>
            <p style="line-height:1.7">${escapeHtml(message)}</p>
            <p style="margin:30px 0;text-align:center">
              <a href="${safeUrl}"
                 style="display:inline-block;background:#D4AF37;color:#111;padding:14px 24px;border-radius:8px;text-decoration:none;font-weight:bold">
                ${escapeHtml(buttonLabel)}
              </a>
            </p>
          </div>
          <div style="background:#111;color:#ddd;padding:24px;text-align:center;font-size:12px">
            Freedom Dance Studio<br>
            3110 E. Sunset Rd., Suite C<br>
            Las Vegas, NV 89120
          </div>
        </div>
      </div>
    `,
    text: `${heading}\n\nHi ${firstName},\n\n${message}\n\n${url}\n\nFreedom Dance Studio`,
  };
}

export async function requestPasswordReset(email) {
  return requestPasswordResetInternal(email, sendEmail, false);
}

export async function simulatePasswordResetEmail(email, mockSender) {
  if (!environment.isTest || typeof mockSender !== "function") {
    throw new Error("Email simulation requires local test mode.");
  }

  if (!String(email).toLowerCase().endsWith("@example.invalid")) {
    throw new Error("Simulation requires a synthetic email address.");
  }

  return requestPasswordResetInternal(email, mockSender, true);
}

async function requestPasswordResetInternal(email, sender, simulation) {
  if (!simulation && (environment.isTest || !environment.emailEnabled)) {
    return genericResponse;
  }

  const normalizedEmail = String(email ?? "")
    .trim()
    .toLowerCase();

  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);

  const now = new Date();

  const request = await prisma.$transaction(
    async (tx) => {
      const user = await tx.user.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true,
          email: true,
          firstName: true,
          isActive: true,
        },
      });

      if (!user?.isActive) return null;

      const locked = await tx.$queryRaw`
        SELECT "email", "isActive", "updatedAt"
        FROM "User"
        WHERE "id" = ${user.id}
        FOR UPDATE
      `;

      const current = locked[0];

      if (
        !current?.isActive ||
        current.email !== normalizedEmail
      ) return null;

      const recent = await tx.passwordResetToken.findFirst({
        where: {
          userId: user.id,
          createdAt: {
            gte: new Date(
              now.getTime() - REQUEST_COOLDOWN_MS
            ),
          },
        },
      });

      if (recent) return null;

      await tx.passwordResetToken.updateMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
        data: { usedAt: now },
      });

      const record = await tx.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          createdAt: new Date(),
          expiresAt: new Date(
            now.getTime() + RESET_DURATION_MS
          ),
        },
      });

      return { user, record };
    },
    { isolationLevel: "Serializable" }
  ).catch((error) => {
    if (error.code === "P2034") return null;
    throw error;
  });

  if (!request) return genericResponse;

  const url = new URL(
    "/reset-password",
    environment.clientUrl
  );

  // Fragment avoids sending the token in HTTP URLs.
  url.hash = new URLSearchParams({ token }).toString();

  const content = buildAccountEmail({
    firstName: request.user.firstName,
    heading: "Reset your password",
    message:
      "Use the button below to reset your password. This link expires in 30 minutes and can only be used once. If you did not request this, ignore this email.",
    buttonLabel: "Reset My Password",
    url: url.toString(),
  });

  try {
    const result = await sender({
      to: request.user.email,
      subject: "Reset your Freedom Dance Studio password",
      ...content,
      idempotencyKey: `fds-reset-${request.record.id}`,
    });

    if (!result?.success || result.skipped) {
      throw new Error("Reset email was not accepted.");
    }
  } catch {
    await prisma.passwordResetToken.updateMany({
      where: {
        id: request.record.id,
        usedAt: null,
      },
      data: { usedAt: new Date() },
    });

    // Never log the token, email body or reset link.
    console.error("[Account] Password reset email failed.");
  }

  return genericResponse;
}

export async function resetPassword(token, password) {
  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token)
  ) {
    return false;
  }

  if (
    typeof password !== "string" ||
    password.length < 12 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return false;
  }

  const tokenHash = hashToken(token);

  const candidate = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          isActive: true,
          email: true,
          passwordHash: true,
          updatedAt: true,
        },
      },
    },
  });

  if (
    !candidate ||
    candidate.usedAt ||
    candidate.expiresAt <= new Date() ||
    candidate.createdAt < candidate.user.updatedAt ||
    !candidate.user.isActive
  ) {
    return false;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    return await prisma.$transaction(
      async (tx) => {
        const now = new Date();

        const rows = await tx.$queryRaw`
          SELECT "passwordHash", "isActive", "email", "updatedAt"
          FROM "User"
          WHERE "id" = ${candidate.userId}
          FOR UPDATE
        `;

        const current = rows[0];

        if (
          !current ||
          !current.isActive ||
          current.passwordHash !== candidate.user.passwordHash ||
          candidate.createdAt < current.updatedAt ||
          current.email !== candidate.user.email
        ) {
          return false;
        }

        const claimed = await tx.passwordResetToken.updateMany({
          where: {
            id: candidate.id,
            tokenHash,
            usedAt: null,
            expiresAt: { gt: now },
          },
          data: { usedAt: now },
        });

        if (claimed.count !== 1) return false;

        const updated = await tx.user.updateMany({
          where: {
            id: candidate.userId,
            isActive: true,
          },
          data: { passwordHash },
        });

        if (updated.count !== 1) {
          throw new Error("Account unavailable.");
        }

        await tx.session.updateMany({
          where: {
            userId: candidate.userId,
            revokedAt: null,
          },
          data: { revokedAt: now },
        });

        await tx.passwordResetToken.updateMany({
          where: {
            userId: candidate.userId,
            usedAt: null,
          },
          data: { usedAt: now },
        });

        return true;
      },
      { isolationLevel: "Serializable" }
    );
  } catch (error) {
    if (error.code === "P2034") return false;
    throw error;
  }
}

export async function sendWelcomeEmail(user) {
  if (
    environment.isTest ||
    !environment.emailEnabled ||
    !user?.email ||
    !user.isActive
  ) {
    return;
  }

  const content = buildAccountEmail({
    firstName: user.firstName,
    heading: "Welcome to Freedom Dance Studio!",
    message:
      "Your account is ready. Explore our dance classes, book your favorite sessions, discover upcoming events and manage your membership. We look forward to dancing with you!",
    buttonLabel: "Explore Dance Classes",
    url: new URL(
      "/classes",
      environment.clientUrl
    ).toString(),
  });

  try {
    await sendEmail({
      to: user.email,
      subject: "Welcome to Freedom Dance Studio!",
      ...content,
      idempotencyKey: `fds-welcome-${user.id}`,
    });
  } catch {
    console.error("[Account] Welcome email failed.");
  }
}