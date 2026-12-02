import environment from "../config/env.js";
import assert from "node:assert/strict";

// ==========================================
// LOCAL TEST ENVIRONMENT PROTECTION
// ==========================================

if (!environment.isTest) {
  console.error("[Safety] Local test mode is required.");
  process.exit(1);
}

const { default: prisma, verifyTestDatabase } =
  await import("../lib/prisma.js");

const {
  startNotificationWorker,
  stopNotificationWorker,
  getNotificationWorkerStatus,
} = await import("../jobs/notificationWorker.js");

const { isAIEnabled, getOpenAIClient } = await import("../lib/openai.js");

// ==========================================
// ENVIRONMENT OVERRIDE HELPER
// ==========================================

async function withEnvironmentOverrides(overrides, callback) {
  const previous = {};

  for (const [key, value] of Object.entries(overrides)) {
    previous[key] = process.env[key];
    process.env[key] = value;
  }

  try {
    return await callback();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

// ==========================================
// TEST 7: NOTIFICATION WORKER
// ==========================================

async function testNotificationWorker() {
  console.log("\nTEST 7 — NOTIFICATION WORKER SAFETY");

  assert.equal(environment.notificationWorkerEnabled, false);

  const before = getNotificationWorkerStatus();

  assert.equal(before.started, false);
  assert.equal(before.processing, false);

  await withEnvironmentOverrides(
    {
      NOTIFICATION_WORKER_ENABLED: "true",
      EMAIL_ENABLED: "true",
      NOTIFICATION_WORKER_TEST_RECIPIENT: "test@example.invalid",
      NOTIFICATION_WORKER_CREATED_AFTER: "2026-01-01T00:00:00.000Z",
    },
    async () => {
      const result = startNotificationWorker();

      assert.equal(result, false, "Notification worker must refuse to start.");

      const status = getNotificationWorkerStatus();

      assert.equal(status.started, false);
      assert.equal(status.processing, false);
      assert.equal(status.mode, "LOCAL_TEST_DISABLED");

      console.table(status);
    },
  );

  console.log("[PASS] Worker startup blocked.");
  console.log("[PASS] Worker environment overrides rejected.");
  console.log("[PASS] No notification cycle started.");
}

// ==========================================
// TEST 8: OPENAI SAFETY
// ==========================================

async function testOpenAI() {
  console.log("\nTEST 8 — OPENAI SAFETY");

  assert.equal(environment.aiEnabled, false);
  assert.equal(isAIEnabled(), false);

  assert.throws(() => getOpenAIClient(), /disabled in local test mode/i);

  console.log("[PASS] OpenAI client initialization blocked.");

  await withEnvironmentOverrides(
    {
      AI_ENABLED: "true",
      OPENAI_API_KEY: "fake-local-test-key",
    },
    async () => {
      assert.equal(
        isAIEnabled(),
        false,
        "AI must remain disabled in test mode.",
      );

      assert.throws(() => getOpenAIClient(), /disabled in local test mode/i);
    },
  );

  console.log("[PASS] AI environment overrides rejected.");
  console.log("[PASS] OpenAI client access blocked.");
}

// ==========================================
// TEST 9: PAYMENT CONFIGURATION SAFETY
// ==========================================

async function testPaymentConfiguration() {
  console.log("\nTEST 9 — PAYMENT CONFIGURATION SAFETY");

  assert.equal(environment.stripeEnabled, false);
  assert.equal(environment.paymentsEnabled, false);

  assert.equal(process.env.STRIPE_ENABLED, "false");
  assert.equal(process.env.PAYMENTS_ENABLED, "false");

  const credentialKeys = [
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

  for (const key of credentialKeys) {
    assert.equal(
      process.env[key],
      undefined,
      `External credential must not exist: ${key}`,
    );
  }

  console.log("[PASS] External credentials removed.");

  assert.equal(
    Object.isFrozen(environment),
    true,
    "Environment configuration must be immutable.",
  );

  await withEnvironmentOverrides(
    {
      STRIPE_ENABLED: "true",
      PAYMENTS_ENABLED: "true",
    },
    async () => {
      assert.equal(environment.stripeEnabled, false);
      assert.equal(environment.paymentsEnabled, false);
    },
  );

  console.log("[PASS] Immutable payment flags remain disabled.");

  console.table({
    environment: environment.nodeEnv,
    stripeEnabled: environment.stripeEnabled,
    paymentsEnabled: environment.paymentsEnabled,
    credentialsRemoved: true,
    configurationFrozen: Object.isFrozen(environment),
  });

  console.log("[PASS] Payment configuration safety verified.");
}

// ==========================================
// MAIN
// ==========================================

async function main() {
  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("EXTERNAL RUNTIME SAFETY VERIFICATION");
  console.log("==========================================");

  await verifyTestDatabase();

  console.log("[PASS] Local test database verified.");

  await testNotificationWorker();
  await testOpenAI();
  await testPaymentConfiguration();

  console.log("\n==========================================");
  console.log("ALL THREE RUNTIME SAFETY TESTS PASSED");
  console.log("==========================================");
}

main()
  .catch((error) => {
    console.error("\n[FAIL]", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await stopNotificationWorker();
    await prisma.$disconnect();

    console.log("[Database] Connection closed.");
  });
