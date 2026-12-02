import environment from "./config/env.js";

// ==========================================
// REQUIRE LOCAL TEST MODE
// ==========================================

if (!environment.isTest) {
  console.error("[Safety] This script can only run in local test mode.");

  console.error('[Safety] Set NODE_ENV to "test" before running.');

  process.exit(1);
}

const { default: prisma } = await import("./lib/prisma.js");

// ==========================================
// EXPECTED DATABASE CONFIGURATION
// ==========================================

const EXPECTED_DATABASE = "freedom_dance_studio_test";
const EXPECTED_USER = "freedom_test_user";
const EXPECTED_PORT = 5432;

const EXPECTED_ADDRESSES = ["127.0.0.1", "::1"];

// ==========================================
// REQUIRED APPLICATION TABLES
// ==========================================

const REQUIRED_TABLES = [
  "User",
  "Session",
  "DanceClass",
  "Booking",
  "WeeklyClass",
  "WeeklyClassBooking",
  "StudioRoom",
  "RoomOperatingHours",
  "RoomBlock",
  "ClassCancellation",
  "StudioCancellation",

  // Checkout and payments
  "Order",
  "OrderItem",
  "Payment",
  "Refund",
  "PaymentWebhookEvent",

  // Notifications
  "Notification",
  "NotificationDelivery",
  "NotificationPreference",

  // Memberships
  "MembershipPlan",
  "MembershipSubscription",
  "MembershipParticipant",
  "MembershipEntitlement",
  "MembershipUsage",
  "MembershipBilling",

  // Events
  "Event",
  "EventSession",
  "EventTicketType",
  "EventTicketSession",
  "EventBooking",
  "EventBookingItem",

  // Private lessons
  "PrivateLessonPackage",
  "PrivateLessonPurchase",
  "PrivateLessonReservation",
  "PrivateLessonParticipant",
  "InstructorAvailability",
  "InstructorAvailabilityException",

  // Studio rentals
  "RentalCategory",
  "RentalPricingRule",
  "RentalRate",
  "RentalRoom",
  "RentalSeries",
  "StudioRental",
  "RentalPayment",
];

// ==========================================
// MAIN DATABASE SAFETY CHECK
// ==========================================

async function main() {
  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("LOCAL DATABASE SAFETY CHECK");
  console.log("==========================================");

  await prisma.$transaction(
    async (db) => {
      await db.$executeRaw`SET TRANSACTION READ ONLY`;

      // ======================================
      // VERIFY DATABASE IDENTITY
      // ======================================

      const [connection] = await db.$queryRaw`
        SELECT
          current_database() AS database_name,
          current_user AS database_user,
          host(inet_server_addr()) AS server_address,
          inet_server_port() AS server_port,
          NOW() AS server_time
      `;

      if (
        connection.database_name !== EXPECTED_DATABASE ||
        connection.database_user !== EXPECTED_USER ||
        Number(connection.server_port) !== EXPECTED_PORT ||
        !EXPECTED_ADDRESSES.includes(connection.server_address)
      ) {
        throw new Error("Database identity verification failed.");
      }

      console.log("[PASS] Local PostgreSQL connection.");
      console.log("[PASS] Database identity verified.");

      console.table({
        database: connection.database_name,
        user: connection.database_user,
        address: connection.server_address,
        port: connection.server_port,
        serverTime: connection.server_time,
      });

      // ======================================
      // VERIFY READ-ONLY TRANSACTION
      // ======================================

      const [transaction] = await db.$queryRaw`
        SELECT
          current_setting('transaction_read_only') AS read_only
      `;

      if (transaction.read_only !== "on") {
        throw new Error("Read-only transaction verification failed.");
      }

      console.log("[PASS] Read-only transaction verified.");

      // ======================================
      // VERIFY ALL REQUIRED TABLES
      // ======================================

      const existingTables = await db.$queryRaw`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_type = 'BASE TABLE'
        ORDER BY table_name
      `;

      const tableNames = new Set(
        existingTables.map((table) => table.table_name),
      );

      const missingTables = REQUIRED_TABLES.filter(
        (table) => !tableNames.has(table),
      );

      console.log(`\n[Database] Tables found: ${existingTables.length}`);

      console.log(`[Database] Required tables: ${REQUIRED_TABLES.length}`);

      console.table(
        REQUIRED_TABLES.map((table) => ({
          table,
          status: tableNames.has(table) ? "PASS" : "MISSING",
        })),
      );

      if (missingTables.length > 0) {
        throw new Error(`Missing required tables: ${missingTables.join(", ")}`);
      }

      // ======================================
      // VERIFY EXTERNAL SERVICE CONFIGURATION
      // ======================================

      const services = {
        email: environment.emailEnabled,
        sms: environment.smsEnabled,
        ai: environment.aiEnabled,
        notificationWorker: environment.notificationWorkerEnabled,
      };

      if (Object.values(services).some(Boolean)) {
        throw new Error("External services must be disabled in test mode.");
      }

      console.log("\nEXTERNAL SERVICE CONFIGURATION");

      console.table({
        email: "DISABLED",
        sms: "DISABLED",
        ai: "DISABLED",
        notificationWorker: "DISABLED",
      });

      // ======================================
      // DATABASE RECORD COUNTS
      // ======================================

      const [
        users,
        weeklyClasses,
        bookings,
        orders,
        payments,
        notifications,
        deliveries,
        events,
      ] = await Promise.all([
        db.user.count(),
        db.weeklyClass.count(),
        db.weeklyClassBooking.count(),
        db.order.count(),
        db.payment.count(),
        db.notification.count(),
        db.notificationDelivery.count(),
        db.event.count(),
      ]);

      console.log("\nLOCAL DATABASE RECORD COUNTS");

      console.table({
        users,
        weeklyClasses,
        bookings,
        orders,
        payments,
        notifications,
        deliveries,
        events,
      });
    },
    {
      isolationLevel: "RepeatableRead",
      maxWait: 10000,
      timeout: 30000,
    },
  );

  console.log("\n==========================================");
  console.log("LOCAL DATABASE SAFETY CHECK PASSED");
  console.log("==========================================");

  console.log("No database records were modified.");
}

// ==========================================
// EXECUTION
// ==========================================

main()
  .catch((error) => {
    console.error("\n[FAIL] Database safety check failed.");
    console.error("Error code:", error.code || "SAFETY_CHECK_FAILED");
    console.error("Message:", error.message);

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("\n[Database] Connection closed.");
  });
