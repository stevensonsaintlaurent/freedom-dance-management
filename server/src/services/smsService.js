import environment from "../config/env.js";
import twilio from "twilio";

// ==========================================
// TWILIO CLIENT
// ==========================================

let twilioClient;

const getTwilioClient = () => {
  if (environment.isTest) {
    throw new Error("Real SMS delivery is prohibited in test mode.");
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    throw new Error("Twilio credentials are missing.");
  }

  if (!twilioClient) {
    twilioClient = twilio(accountSid, authToken);
  }

  return twilioClient;
};

// ==========================================
// SMS SERVICE STATUS
// ==========================================

export const isSmsEnabled = () => {
  return !environment.isTest && process.env.SMS_ENABLED === "true";
};

// ==========================================
// NORMALIZE PHONE NUMBER
// ==========================================

export const normalizePhoneNumber = (phone) => {
  const cleaned = String(phone || "")
    .trim()
    .replace(/[\s().-]/g, "");

  // United States phone number.
  if (/^\d{10}$/.test(cleaned)) {
    return `+1${cleaned}`;
  }

  // United States number with country code.
  if (/^1\d{10}$/.test(cleaned)) {
    return `+${cleaned}`;
  }

  // International phone number.
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) {
    return cleaned;
  }

  throw new Error("Invalid phone number.");
};

// ==========================================
// SEND SMS
// ==========================================

export const sendSms = async ({ to, body }) => {
  // Prevent real SMS delivery during testing.
  if (environment.isTest) {
    return {
      success: false,
      skipped: true,
      message: "SMS delivery is disabled in test mode.",
    };
  }

  // Check whether SMS delivery is enabled.
  if (!isSmsEnabled()) {
    return {
      success: false,
      skipped: true,
      message: "SMS service is disabled.",
    };
  }

  // Validate required information.
  if (!to || typeof body !== "string" || !body.trim()) {
    throw new Error("Phone number and message are required.");
  }

  if (!process.env.TWILIO_PHONE_NUMBER) {
    throw new Error("TWILIO_PHONE_NUMBER is missing.");
  }

  // Initialize the Twilio client.
  const client = getTwilioClient();

  // Normalize phone numbers.
  const fromNumber = normalizePhoneNumber(process.env.TWILIO_PHONE_NUMBER);

  const toNumber = normalizePhoneNumber(to);

  // Send the SMS message.
  const message = await client.messages.create({
    from: fromNumber,
    to: toNumber,
    body: body.trim(),
  });

  // Verify the provider response.
  if (!message?.sid) {
    throw new Error("SMS provider did not return a message ID.");
  }

  // Return provider submission information.
  return {
    success: true,
    provider: "TWILIO",
    messageId: message.sid,
    status: message.status,
  };
};
