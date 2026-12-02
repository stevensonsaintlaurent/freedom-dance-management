import environment from "../config/env.js";

if (!environment.isTest) {
  console.error("[Safety] Local test mode is required.");
  process.exit(1);
}

const { default: prisma } = await import("../lib/prisma.js");

const { processNotificationDelivery, processPendingNotifications } =
  await import("../services/notificationDeliveryService.js");

const { isEmailEnabled } = await import("../services/emailService.js");

const { isSmsEnabled } = await import("../services/smsService.js");

// ==========================================
// DATABASE SAFETY
// ==========================================

async function verifyDatabase() {
  const [db] = await prisma.$queryRaw`
    SELECT
      current_database() AS database_name,
      current_user AS database_user,
      host(inet_server_addr()) AS server_address,
      inet_server_port() AS server_port
  `;

  if (
    db.database_name !== "freedom_dance_studio_test" ||
    db.database_user !== "freedom_test_user" ||
    !["127.0.0.1", "::1"].includes(db.server_address) ||
    Number(db.server_port) !== 5432
  ) {
    throw new Error("Unsafe database connection.");
  }

  console.log("[PASS] Local test database verified.");
}

// ==========================================
// QUEUE SNAPSHOT
// ==========================================

async function getQueueSnapshot() {
  return prisma.notificationDelivery.findMany({
    orderBy: {
      id: "asc",
    },
  });
}

// ==========================================
// MAIN SAFETY TEST
// ==========================================

async function main() {
  console.log("\nFREEDOM DANCE STUDIO");
  console.log("NOTIFICATION DELIVERY SAFETY TEST\n");

  await verifyDatabase();

  if (
    isEmailEnabled() ||
    isSmsEnabled() ||
    environment.notificationWorkerEnabled
  ) {
    throw new Error("External notification delivery must be disabled.");
  }

  console.log("[PASS] Email disabled.");
  console.log("[PASS] SMS disabled.");
  console.log("[PASS] Notification worker disabled.");

  const before = await getQueueSnapshot();

  const selected = before.find((delivery) =>
    ["PENDING", "FAILED"].includes(delivery.status),
  );

  const deliveryId = selected?.id || "00000000-0000-4000-8000-000000000000";

  // ==========================================
  // TEST ATTEMPTED ENVIRONMENT OVERRIDES
  // ==========================================

  const previousEmail = process.env.EMAIL_ENABLED;
  const previousSms = process.env.SMS_ENABLED;

  let individualResult;
  let batchResult;

  try {
    // Deliberately attempt to override the flags.
    // Test-mode protections must still block delivery.

    process.env.EMAIL_ENABLED = "true";
    process.env.SMS_ENABLED = "true";

    if (isEmailEnabled() || isSmsEnabled()) {
      throw new Error("Safety failure: environment override enabled delivery.");
    }

    console.log("[PASS] Delivery overrides rejected.");

    individualResult = await processNotificationDelivery(deliveryId);

    batchResult = await processPendingNotifications({
      recipient: "test@example.invalid",
      createdAfter: new Date(0),
      limit: 10,
    });
  } finally {
    if (previousEmail === undefined) {
      delete process.env.EMAIL_ENABLED;
    } else {
      process.env.EMAIL_ENABLED = previousEmail;
    }

    if (previousSms === undefined) {
      delete process.env.SMS_ENABLED;
    } else {
      process.env.SMS_ENABLED = previousSms;
    }
  }

  // ==========================================
  // VERIFY QUEUE PRESERVATION
  // ==========================================

  // Verify that individual delivery was blocked.
  if (individualResult?.status !== "SKIPPED") {
    throw new Error("Safety failure: individual notification was not skipped.");
  }

  console.log("[PASS] Individual notification delivery blocked.");

  // Verify that batch processing performed no operations.
  const expectedZeroFields = [
    "processed",
    "sent",
    "failed",
    "cancelled",
    "skipped",
    "reviewRequired",
  ];

  for (const field of expectedZeroFields) {
    if (batchResult?.[field] !== 0) {
      throw new Error(`Safety failure: unexpected batch result for ${field}.`);
    }
  }

  console.log("[PASS] Batch notification processing blocked.");

  const after = await getQueueSnapshot();

  if (JSON.stringify(before) !== JSON.stringify(after)) {
    throw new Error("Safety failure: notification records were modified.");
  }

  console.log("[PASS] Notification queue unchanged.");

  console.log("\nIndividual result:", individualResult);
  console.log("\nBatch result:", batchResult);

  console.table({
    environment: environment.nodeEnv,
    database: "freedom_dance_studio_test",
    emailEnabled: isEmailEnabled(),
    smsEnabled: isSmsEnabled(),
    workerEnabled: environment.notificationWorkerEnabled,
    notificationsBefore: before.length,
    notificationsAfter: after.length,
    existingRecordTested: Boolean(selected),
    queueUnchanged: true,
  });

  if (!selected) {
    console.log(
      "[INFO] Repeat this test after creating synthetic notifications.",
    );
  }

  console.log("\nNOTIFICATION SAFETY CHECK PASSED");
}

main()
  .catch((error) => {
    console.error("[FAIL]", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
