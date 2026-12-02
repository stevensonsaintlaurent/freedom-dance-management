import environment from "./config/env.js";

// ==========================================
// LOCAL TEST ENVIRONMENT PROTECTION
// ==========================================

if (!environment.isTest) {
  console.error("[Safety] Local test mode is required.");
  process.exit(1);
}

const { default: prisma } = await import("./lib/prisma.js");

// ==========================================
// DATABASE IDENTITY VERIFICATION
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

  return connection;
}

// ==========================================
// DATABASE CONNECTION TEST
// ==========================================

async function testDatabase() {
  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("LOCAL PRISMA CONNECTION TEST");
  console.log("==========================================");

  await prisma.$transaction(
    async (db) => {
      await db.$executeRaw`SET TRANSACTION READ ONLY`;

      const connection = await verifyDatabase(db);

      console.log("[PASS] Local database identity verified.");

      const [
        users,
        sessions,
        weeklyClasses,
        studioRooms,
        bookings,
        orders,
        payments,
      ] = await Promise.all([
        db.user.count(),
        db.session.count(),
        db.weeklyClass.count(),
        db.studioRoom.count(),
        db.weeklyClassBooking.count(),
        db.order.count(),
        db.payment.count(),
      ]);

      console.log("\nDATABASE CONNECTION");

      console.table({
        environment: environment.nodeEnv,
        database: connection.database_name,
        user: connection.database_user,
        address: connection.server_address,
        port: connection.server_port,
      });

      console.log("\nDATABASE RECORD COUNTS");

      console.table({
        users,
        sessions,
        weeklyClasses,
        studioRooms,
        bookings,
        orders,
        payments,
      });
    },
    {
      isolationLevel: "RepeatableRead",
      maxWait: 10000,
      timeout: 30000,
    },
  );

  console.log("\n[PASS] Prisma connected successfully.");
  console.log("No database records modified.");
}

// ==========================================
// EXECUTION
// ==========================================

testDatabase()
  .catch((error) => {
    console.error("[FAIL] Database connection:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("[Database] Connection closed.");
  });
