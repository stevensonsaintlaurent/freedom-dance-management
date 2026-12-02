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
// NOTIFICATION DIAGNOSTICS
// ==========================================

async function main() {
  const email = (process.argv[2] || "test@example.invalid")
    .trim()
    .toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.invalid$/.test(email)) {
    throw new Error("Use a synthetic test email ending in .invalid.");
  }

  const now = new Date();

  console.log("\nFREEDOM DANCE STUDIO");
  console.log("LOCAL NOTIFICATION DIAGNOSTICS\n");

  await prisma.$transaction(
    async (db) => {
      await db.$executeRaw`SET TRANSACTION READ ONLY`;

      await verifyDatabase(db);

      console.log("[PASS] Local test database verified.");

      // ==========================================
      // MATCHING BOOKINGS
      // ==========================================

      const bookings = await db.weeklyClassBooking.findMany({
        where: {
          guestEmail: {
            equals: email,
            mode: "insensitive",
          },
        },

        orderBy: {
          createdAt: "desc",
        },

        take: 10,

        select: {
          id: true,
          bookingReference: true,
          status: true,
          classDate: true,
          createdAt: true,

          weeklyClass: {
            select: {
              title: true,
            },
          },

          _count: {
            select: {
              notifications: true,
              notificationDeliveries: true,
            },
          },
        },
      });

      console.log("Current UTC time:", now.toISOString());
      console.log("Matching bookings:");

      console.table(
        bookings.map(({ weeklyClass, _count, ...booking }) => ({
          ...booking,
          class: weeklyClass?.title,
          dashboard: _count.notifications,
          deliveries: _count.notificationDeliveries,
        })),
      );

      // ==========================================
      // RELATED DELIVERY RECORDS
      // ==========================================

      const deliveries = await db.notificationDelivery.findMany({
        where: {
          OR: [
            {
              recipient: {
                equals: email,
                mode: "insensitive",
              },
            },
            {
              weeklyBookingId: {
                in: bookings.map((booking) => booking.id),
              },
            },
          ],
        },

        orderBy: {
          createdAt: "desc",
        },

        take: 50,

        select: {
          id: true,
          weeklyBookingId: true,
          recipient: true,
          channel: true,
          type: true,
          status: true,
          scheduledAt: true,
          nextAttemptAt: true,
          attemptCount: true,
          maxAttempts: true,
          expiresAt: true,
        },
      });

      console.log("\nRELATED DELIVERY RECORDS");

      console.table(
        deliveries.map(({ recipient, ...delivery }) => ({
          ...delivery,

          recipient: recipient.toLowerCase() === email ? "TEST EMAIL" : "OTHER",

          due: delivery.scheduledAt <= now && delivery.nextAttemptAt <= now,

          expired: Boolean(delivery.expiresAt && delivery.expiresAt <= now),
        })),
      );

      // ==========================================
      // DATABASE TOTALS
      // ==========================================

      const [bookingCount, notificationCount, deliveryCount] =
        await Promise.all([
          db.weeklyClassBooking.count(),
          db.notification.count(),
          db.notificationDelivery.count(),
        ]);

      console.log("\nDATABASE TOTALS");

      console.table({
        bookings: bookingCount,
        notifications: notificationCount,
        deliveries: deliveryCount,
      });
    },
    {
      isolationLevel: "RepeatableRead",
      maxWait: 10000,
      timeout: 30000,
    },
  );

  console.log("\nRead-only diagnostic completed.");
  console.log("No emails or SMS messages sent.");
  console.log("No database records modified.");
}

// ==========================================
// EXECUTION
// ==========================================

main()
  .catch((error) => {
    console.error("Diagnostic failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
