import { config } from "dotenv";
import { fileURLToPath } from "node:url";

// ==========================================
// ENVIRONMENT SELECTION
// ==========================================

const isTest = process.env.NODE_ENV === "test";

const stripeSandbox =
  process.env.FDS_STRIPE_SANDBOX === "true";

if (stripeSandbox && !isTest) {
  throw new Error("Stripe sandbox requires local test mode.");
}

const sandboxKey = stripeSandbox
  ? process.env.FDS_SANDBOX_STRIPE_KEY?.trim()
  : undefined;

const sandboxWebhook = stripeSandbox
  ? process.env.FDS_SANDBOX_WEBHOOK_SECRET?.trim()
  : undefined;

delete process.env.FDS_SANDBOX_STRIPE_KEY;
delete process.env.FDS_SANDBOX_WEBHOOK_SECRET;

if (
  stripeSandbox &&
  (!sandboxKey?.startsWith("sk_test_") ||
   !sandboxWebhook?.startsWith("whsec_"))
) {
  throw new Error("Valid Stripe sandbox credentials are required.");
}

const envFile = isTest ? ".env.test" : ".env";

const envPath = fileURLToPath(new URL(`../../${envFile}`, import.meta.url));

// ==========================================
// REMOVE INHERITED EXTERNAL CREDENTIALS
// ==========================================

const externalCredentialKeys = [
  "OPENAI_API_KEY",
  "RESEND_API_KEY",
  "TWILIO_ACCOUNT_SID",
  "TWILIO_AUTH_TOKEN",
  "TWILIO_API_KEY",
  "TWILIO_API_SECRET",
  "TWILIO_PHONE_NUMBER",
  "TWILIO_MESSAGING_SERVICE_SID",
  "STRIPE_SECRET_KEY",
  "STRIPE_API_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "STRIPE_PUBLISHABLE_KEY",
];

function removeExternalCredentials() {
  for (const key of externalCredentialKeys) {
    delete process.env[key];
  }
}

if (isTest) {
  removeExternalCredentials();
}

// ==========================================
// LOAD ENVIRONMENT CONFIGURATION
// ==========================================

const result = config({
  path: envPath,
  override: isTest,
});

if (isTest && (result.error || !result.parsed?.DATABASE_URL)) {
  throw new Error("Missing test database configuration.");
}

if (!isTest && process.env.NODE_ENV === "test") {
  throw new Error("Test mode must be selected before loading the application.");
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured.");
}

// ==========================================
// VALIDATE LOCAL TEST DATABASE
// ==========================================

function validateTestDatabase(connectionString) {
  let databaseUrl;

  try {
    databaseUrl = new URL(connectionString);
  } catch {
    throw new Error("Invalid test database connection string.");
  }

  const validProtocol = ["postgresql:", "postgres:"].includes(
    databaseUrl.protocol,
  );

  const validHost = ["localhost", "127.0.0.1"].includes(databaseUrl.hostname);

  const validDatabase = databaseUrl.pathname === "/freedom_dance_studio_test";

  const validUser = databaseUrl.username === "freedom_test_user";

  const validPort = databaseUrl.port === "5432";

  const validParameters = [...databaseUrl.searchParams.entries()].every(
    ([key, value]) => key === "schema" && value === "public",
  );

  if (
    !validProtocol ||
    !validHost ||
    !validDatabase ||
    !validUser ||
    !validPort ||
    !validParameters ||
    !databaseUrl.password
  ) {
    throw new Error("Safety check failed: invalid local test database.");
  }

  return databaseUrl.toString();
}

// ==========================================
// TEST ENVIRONMENT SAFETY
// ==========================================

if (isTest) {
  process.env.DATABASE_URL = validateTestDatabase(result.parsed.DATABASE_URL);

  // Remove credentials that may have been
  // accidentally included in .env.test.

  removeExternalCredentials();

  // Force isolated application configuration.

  process.env.NODE_ENV = "test";
  process.env.PORT = "5001";

  process.env.CLIENT_URL = "http://localhost:5173";

  // Disable external services.

  process.env.AI_ENABLED = "false";
  process.env.EMAIL_ENABLED = "false";
  process.env.SMS_ENABLED = "false";

  process.env.NOTIFICATION_WORKER_ENABLED = "false";

  process.env.STRIPE_ENABLED = String(stripeSandbox);

  process.env.PAYMENTS_ENABLED = String(stripeSandbox);

  if (stripeSandbox) {
    process.env.STRIPE_SECRET_KEY = sandboxKey;
    process.env.STRIPE_WEBHOOK_SECRET = sandboxWebhook;
  }

  console.log("[Environment] LOCAL TEST MODE");
  console.log("[Database] Local PostgreSQL");
  console.log("[Email] Disabled");
  console.log("[SMS] Disabled");
  console.log("[AI] Disabled");
  console.log("[Notification Worker] Disabled");
  console.log("[Stripe]", stripeSandbox ? "SANDBOX ONLY" : "Disabled");
  console.log("[Payments]", stripeSandbox ? "SANDBOX ONLY" : "Disabled");
} else {
  console.log("[Environment] Default configuration");
}

// ==========================================
// VALIDATE SERVER PORT
// ==========================================

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error("Invalid server port.");
}

// ==========================================
// IMMUTABLE ENVIRONMENT CONFIGURATION
// ==========================================

if (process.env.NODE_ENV === "production") {
  let client;
  let database;

  try {
    client = new URL(process.env.CLIENT_URL);
    database = new URL(process.env.DATABASE_URL);
  } catch {
    throw new Error("Invalid production configuration.");
  }

  if (
    client.protocol !== "https:" ||
    client.origin !== process.env.CLIENT_URL ||
    client.username ||
    client.password
  ) {
    throw new Error("CLIENT_URL must be an HTTPS origin.");
  }

  if (
    !["postgresql:", "postgres:"].includes(database.protocol) ||
    !database.hostname ||
    !database.username ||
    !database.password ||
    database.pathname.length < 2 ||
    /test|verify/i.test(database.pathname) ||
    ["localhost", "127.0.0.1", "[::1]"].includes(database.hostname)
  ) {
    throw new Error("Invalid production database.");
  }

  // Keep unapproved integrations disabled.
  for (const flag of [
    "SMS_ENABLED",
    "AI_ENABLED",
    "STRIPE_ENABLED",
    "PAYMENTS_ENABLED"
  ]) {
    if (process.env[flag] === "true") {
      throw new Error(`Production integration not approved: ${flag}`);
    }
    process.env[flag] = "false";
  }

  const emailRequested =
    process.env.EMAIL_ENABLED === "true";

  const workerRequested =
    process.env.NOTIFICATION_WORKER_ENABLED === "true";

  if (workerRequested && !emailRequested) {
    throw new Error("Notification worker requires email delivery.");
  }

  if (emailRequested) {
    if (process.env.FDS_EMAIL_MODE !== "controlled") {
      throw new Error("Controlled email approval is required.");
    }

    const recipient =
      process.env.NOTIFICATION_WORKER_TEST_RECIPIENT
        ?.trim().toLowerCase();

    if (recipient !== "freedomdancelasvegas@gmail.com") {
      throw new Error("Invalid controlled email recipient.");
    }

    const cutoff =
      process.env.NOTIFICATION_WORKER_CREATED_AFTER?.trim();

    if (
      !cutoff ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(cutoff) ||
      !Number.isFinite(new Date(cutoff).getTime())
    ) {
      throw new Error("Valid UTC email cutoff is required.");
    }

    if (
      !process.env.RESEND_API_KEY?.startsWith("re_") ||
      !process.env.EMAIL_FROM?.trim()
    ) {
      throw new Error("Email provider configuration is incomplete.");
    }

    process.env.NOTIFICATION_WORKER_TEST_RECIPIENT = recipient;
    process.env.NOTIFICATION_WORKER_CREATED_AFTER = cutoff;
  }

  for (const key of externalCredentialKeys) {
    if (emailRequested && key === "RESEND_API_KEY") continue;
    delete process.env[key];
  }
}
export const environment = Object.freeze({
  nodeEnv: process.env.NODE_ENV || "development",

  isTest,
  stripeSandbox,

  isProduction: !isTest && process.env.NODE_ENV === "production",

  port,

  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",

  emailEnabled: !isTest && process.env.EMAIL_ENABLED === "true",

  emailMode: isTest
    ? "disabled"
    : process.env.FDS_EMAIL_MODE || "disabled",

  controlledEmailCreatedAfter:
    process.env.NODE_ENV === "test"
      ? null
      : process.env.NOTIFICATION_WORKER_CREATED_AFTER?.trim() || null,
  controlledEmailRecipient: isTest
    ? null
    : process.env.NOTIFICATION_WORKER_TEST_RECIPIENT
        ?.trim().toLowerCase() || null,

  smsEnabled: !isTest && process.env.SMS_ENABLED === "true",

  aiEnabled: !isTest && process.env.AI_ENABLED === "true",

  notificationWorkerEnabled:
    !isTest && process.env.NOTIFICATION_WORKER_ENABLED === "true",

  stripeEnabled: stripeSandbox,

  paymentsEnabled: isTest ? stripeSandbox : process.env.PAYMENTS_ENABLED === "true",
});

if (environment.emailEnabled) {
  if (
    environment.emailMode !== "controlled" ||
    environment.controlledEmailRecipient !==
      "freedomdancelasvegas@gmail.com"
  ) {
    throw new Error(
      "Controlled email approval is required in every environment."
    );
  }

  const cutoff = environment.controlledEmailCreatedAfter;

  if (
    typeof cutoff !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(cutoff) ||
    !Number.isFinite(Date.parse(cutoff))
  ) {
    throw new Error("Valid UTC email cutoff is required.");
  }

  if (
    !process.env.RESEND_API_KEY?.startsWith("re_") ||
    !process.env.EMAIL_FROM?.trim()
  ) {
    throw new Error("Email provider configuration is incomplete.");
  }
}

if (
  environment.notificationWorkerEnabled &&
  !environment.emailEnabled
) {
  throw new Error("Notification worker requires email delivery.");
}

export default environment;
