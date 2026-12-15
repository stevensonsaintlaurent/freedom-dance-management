import environment from "../config/env.js";
import { Resend } from "resend";

// ==========================================
// EMAIL CLIENT
// ==========================================

let resendClient;

const getResendClient = () => {
  if (environment.isTest) {
    throw new Error("Real email delivery is prohibited in test mode.");
  }

  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is missing.");
  }

  return (resendClient ||= new Resend(process.env.RESEND_API_KEY));
};

// ==========================================
// EMAIL SERVICE STATUS
// ==========================================

export const isEmailEnabled = () => {
  return !environment.isTest && environment.emailEnabled;
};

// ==========================================
// SEND EMAIL
// ==========================================

export const sendEmail = async ({
  to,
  subject,
  html,
  text,
  idempotencyKey,
}) => {
  // Prevent real email delivery during testing.
  if (environment.isTest) {
    return {
      success: false,
      skipped: true,
      message: "Email delivery is disabled in test mode.",
    };
  }

  // Check whether the email service is enabled.
  if (!isEmailEnabled()) {
    return {
      success: false,
      skipped: true,
      message: "Email service is disabled.",
    };
  }

  // Validate required information.
  if (!to || !subject || (!html && !text)) {
    throw new Error("Missing required email information.");
  }

  const recipient = typeof to === "string"
    ? to.trim().toLowerCase()
    : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    throw new Error("Invalid email recipient.");
  }

  const controlledRecipient =
    environment.controlledEmailRecipient;

  if (
    environment.isProduction &&
    (
      environment.emailMode !== "controlled" ||
      !controlledRecipient
    )
  ) {
    throw new Error("Production email delivery is not approved.");
  }

  if (
    controlledRecipient &&
    recipient !== controlledRecipient
  ) {
    return {
      success: false,
      skipped: true,
      message: "Recipient outside controlled delivery scope.",
    };
  }

  if (!process.env.EMAIL_FROM) {
    throw new Error("EMAIL_FROM is missing.");
  }

  // Initialize the email provider.
  const resend = getResendClient();

  // Build the email.
  const email = {
    from: process.env.EMAIL_FROM,
    to: recipient,
    subject,

    ...(html ? { html } : {}),

    ...(text ? { text } : {}),

    ...(process.env.EMAIL_REPLY_TO
      ? {
          replyTo: process.env.EMAIL_REPLY_TO,
        }
      : {}),
  };

  // Send the email with optional idempotency protection.
  const { data, error } = await resend.emails.send(
    email,
    idempotencyKey ? { idempotencyKey } : undefined,
  );

  // Handle provider errors.
  if (error) {
    const deliveryError = new Error(error.message || "Unable to send email.");

    deliveryError.provider = "RESEND";
    deliveryError.providerErrorName = error.name;
    deliveryError.statusCode = error.statusCode;

    throw deliveryError;
  }

  // Verify the provider response.
  if (!data?.id) {
    throw new Error("Email provider did not return a message ID.");
  }

  // Return successful delivery information.
  return {
    success: true,
    provider: "RESEND",
    messageId: data.id,
  };
};
