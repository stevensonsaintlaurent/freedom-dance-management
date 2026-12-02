import environment from "./src/config/env.js";

// ==========================================
// LOCAL TEST ENVIRONMENT PROTECTION
// ==========================================

if (!environment.isTest) {
  console.error("[Safety] Local test mode is required.");
  process.exit(1);
}

// Use the centralized Prisma connection.
// Do not create a separate database adapter.

const { default: prisma } = await import("./src/lib/prisma.js");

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

  console.log("[PASS] Local test database verified.");

  return connection;
}

// ==========================================
// CHECK MIGRATION HISTORY
// ==========================================

async function main() {
  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("LOCAL DATABASE MIGRATION INSPECTION");
  console.log("==========================================");

  await prisma.$transaction(
    async (db) => {
      await db.$executeRaw`SET TRANSACTION READ ONLY`;

      const connection = await verifyDatabase(db);

      console.table({
        environment: environment.nodeEnv,
        database: connection.database_name,
        user: connection.database_user,
        address: connection.server_address,
        port: connection.server_port,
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
      // CHECK MIGRATION TABLE EXISTENCE
      // ======================================

      const [migrationTable] = await db.$queryRaw`
        SELECT EXISTS (
          SELECT 1
          FROM information_schema.tables
          WHERE table_schema = 'public'
            AND table_name = '_prisma_migrations'
        ) AS table_exists
      `;

      const [tableCount] = await db.$queryRaw`
        SELECT COUNT(*)::integer AS total
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_type = 'BASE TABLE'
          AND table_name <> '_prisma_migrations'
      `;

      console.log("\nApplication tables:", tableCount.total);

      // A database initialized using prisma db push
      // may not have migration history.

      if (!migrationTable.table_exists) {
        console.log("\n[INFO] No Prisma migration history table found.");

        console.log(
          "This is expected for a database initialized using prisma db push.",
        );

        console.log(
          "Migration history is unavailable; schema compatibility must be verified separately.",
        );

        return;
      }

      // ======================================
      // READ MIGRATION HISTORY
      // ======================================

      const migrations = await db.$queryRaw`
        SELECT
          migration_name,
          started_at,
          finished_at,
          rolled_back_at
        FROM public."_prisma_migrations"
        ORDER BY started_at ASC
      `;

      const results = migrations.map((migration) => ({
        name: migration.migration_name,
        startedAt: migration.started_at,
        finishedAt: migration.finished_at,
        rolledBackAt: migration.rolled_back_at,

        status: migration.rolled_back_at
          ? "ROLLED_BACK"
          : migration.finished_at
            ? "APPLIED"
            : "INCOMPLETE",
      }));

      console.log("\nMIGRATION HISTORY");

      console.table(results);

      const applied = results.filter(
        (migration) => migration.status === "APPLIED",
      ).length;

      const rolledBack = results.filter(
        (migration) => migration.status === "ROLLED_BACK",
      ).length;

      const incomplete = results.filter(
        (migration) => migration.status === "INCOMPLETE",
      ).length;

      console.log("\nMIGRATION SUMMARY");

      console.table({
        totalMigrations: results.length,
        applied,
        rolledBack,
        incomplete,
        applicationTables: tableCount.total,
      });

      if (incomplete > 0) {
        throw new Error(
          "Incomplete migrations detected. Manual review required.",
        );
      }
    },
    {
      isolationLevel: "RepeatableRead",
      maxWait: 10000,
      timeout: 30000,
    },
  );

  console.log("\nMigration inspection completed.");
  console.log("No migrations executed.");
  console.log("No database records modified.");
}

// ==========================================
// EXECUTION
// ==========================================

main()
  .catch((error) => {
    console.error("[FAIL] Migration inspection:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("[Database] Connection closed.");
  });
