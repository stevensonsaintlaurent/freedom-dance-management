import environment from "../config/env.js";

if (!environment.isTest) {
  console.error("[Safety] Local test mode is required.");
  process.exit(1);
}

const { default: prisma } = await import("../lib/prisma.js");

// ==========================================
// DATABASE SAFETY
// ==========================================

async function verifyDatabase(db) {
  const [connection] = await db.$queryRaw`
    SELECT
      current_database() AS database_name,
      current_user AS database_user,
      host(inet_server_addr()) AS server_address,
      inet_server_port() AS server_port
  `;

  if (
    connection.database_name !== "freedom_dance_studio_test" ||
    connection.database_user !== "freedom_test_user" ||
    !["127.0.0.1", "::1"].includes(connection.server_address) ||
    Number(connection.server_port) !== 5432
  ) {
    throw new Error("Unsafe database connection.");
  }
}

// ==========================================
// NOTIFICATION QUEUE AUDIT
// ==========================================

async function auditNotificationQueue() {
  const now = new Date();

  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("LOCAL NOTIFICATION QUEUE AUDIT");
  console.log("==========================================");

  console.log("Audit time:", now.toISOString());

  await prisma.$transaction(
    async (db) => {
      await db.$executeRaw`SET TRANSACTION READ ONLY`;

      await verifyDatabase(db);

      console.log("[PASS] Local test database verified.");

      // ==========================================
      // STATUS SUMMARY
      // ==========================================

      const statusSummary = await db.notificationDelivery.groupBy({
        by: ["status", "channel"],
        _count: {
          _all: true,
        },
      });

      console.log("\n1. DELIVERY STATUS SUMMARY");

      console.table(
        statusSummary.map((item) => ({
          status: item.status,
          channel: item.channel,
          count: item._count._all,
        })),
      );

      // ==========================================
      // PENDING AND FAILED DELIVERIES
      // ==========================================

      const pendingDeliveries = await db.notificationDelivery.findMany({
        where: {
          status: {
            in: ["PENDING", "FAILED"],
          },
        },

        include: {
          weeklyBooking: {
            include: {
              weeklyClass: true,
            },
          },
        },

        orderBy: {
          scheduledAt: "asc",
        },
      });

      console.log("\n2. PENDING AND FAILED DELIVERIES");

      console.table(
        pendingDeliveries.map((delivery) => ({
          id: delivery.id,
          type: delivery.type,
          channel: delivery.channel,
          audience: delivery.payload?.audience || "UNKNOWN",
          status: delivery.status,
          class: delivery.weeklyBooking?.weeklyClass?.title,
          bookingStatus: delivery.weeklyBooking?.status,
          attempts: `${delivery.attemptCount}/${delivery.maxAttempts}`,
          scheduledAt: delivery.scheduledAt.toISOString(),

          due: delivery.scheduledAt <= now && delivery.nextAttemptAt <= now,

          expired: Boolean(delivery.expiresAt && delivery.expiresAt <= now),

          isTest: delivery.payload?.isTest === true,
        })),
      );

      // ==========================================
      // EXPIRED NOTIFICATIONS
      // ==========================================

      const expiredDeliveries = pendingDeliveries.filter(
        (delivery) => delivery.expiresAt && delivery.expiresAt <= now,
      );

      console.log("\n3. EXPIRED NOTIFICATIONS");
      console.log("Total:", expiredDeliveries.length);

      // ==========================================
      // EXHAUSTED RETRIES
      // ==========================================

      const exhaustedDeliveries = pendingDeliveries.filter(
        (delivery) => delivery.attemptCount >= delivery.maxAttempts,
      );

      console.log("\n4. EXHAUSTED RETRIES");
      console.log("Total:", exhaustedDeliveries.length);

      // ==========================================
      // INTERRUPTED DELIVERIES
      // ==========================================

      const interruptedDeliveries = await db.notificationDelivery.findMany({
        where: {
          status: "PROCESSING",

          OR: [
            {
              lockedUntil: {
                lte: now,
              },
            },
            {
              lockedUntil: null,
            },
          ],
        },

        select: {
          id: true,
          type: true,
          channel: true,
          attemptCount: true,
          provider: true,
          providerMessageId: true,
          lockedUntil: true,
        },
      });

      console.log("\n5. INTERRUPTED DELIVERIES");
      console.table(interruptedDeliveries);

      // ==========================================
      // SUCCESSFUL DELIVERIES
      // ==========================================

      const successfulDeliveries = await db.notificationDelivery.findMany({
        where: {
          status: {
            in: ["SENT", "DELIVERED"],
          },
        },

        select: {
          id: true,
          type: true,
          channel: true,
          status: true,
          provider: true,
          providerMessageId: true,
          sentAt: true,
          deliveredAt: true,
        },
      });

      console.log("\n6. SUCCESSFUL DELIVERIES");
      console.table(successfulDeliveries);

      // ==========================================
      // FINAL SUMMARY
      // ==========================================

      console.log("\nFINAL AUDIT SUMMARY");

      console.table({
        pendingAndFailed: pendingDeliveries.length,
        expired: expiredDeliveries.length,
        exhausted: exhaustedDeliveries.length,
        interrupted: interruptedDeliveries.length,
        successful: successfulDeliveries.length,
      });
    },
    {
      isolationLevel: "RepeatableRead",
      maxWait: 10000,
      timeout: 30000,
    },
  );

  console.log("\nRead-only audit completed.");
  console.log("No emails sent.");
  console.log("No reservations deleted.");
  console.log("No database records modified.");
}

// ==========================================
// EXECUTION
// ==========================================

auditNotificationQueue()
  .catch((error) => {
    console.error("Notification audit failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
