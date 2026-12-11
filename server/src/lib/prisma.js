import environment from "../config/env.js";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const { Pool } = pg;

// ==========================================
// DATABASE CONFIGURATION
// ==========================================

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing.");
}

let databaseUrl;

try {
  databaseUrl = new URL(connectionString);
} catch {
  throw new Error("Invalid database connection string.");
}

// ==========================================
// LOCAL TEST DATABASE PROTECTION
// ==========================================

if (environment.isTest) {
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
    throw new Error(
      "Database safety check failed. " +
        "Test mode requires the isolated local PostgreSQL database.",
    );
  }

  console.log("[Prisma] Local test database configuration verified.");
} else {
  console.log("[Prisma] Default database configuration.");
}

// ==========================================
// POSTGRESQL CONNECTION POOL
// ==========================================

const poolOptions = {
  max: 5,
  connectionTimeoutMillis: 15000,
  idleTimeoutMillis: 30000,
  keepAlive: true,
};

const pool = new Pool(
  environment.isTest
    ? {
        ...poolOptions,

        // Explicit connection settings prevent
        // fallback to inherited PostgreSQL settings.

        host: "127.0.0.1",
        port: 5432,

        database: "freedom_dance_studio_test",

        user: "freedom_test_user",

        password: decodeURIComponent(databaseUrl.password),

        ssl: false,

        application_name: "freedom-dance-studio-local-test",

        options: "-c search_path=public",
      }
    : {
        ...poolOptions,
        connectionString,
      },
);

// ==========================================
// POSTGRESQL POOL ERROR HANDLING
// ==========================================

pool.on("error", (error) => {
  console.error(
    "[Database] Unexpected idle connection error:",
    error.code || "DATABASE_CONNECTION_ERROR",
  );
});

// ==========================================
// PRISMA ADAPTER
// ==========================================

const adapter = new PrismaPg(pool);

// ==========================================
// PRISMA CLIENT
// ==========================================

const prisma = new PrismaClient({
  adapter,

  log: ["error", "warn"],
});

// ==========================================
// DATABASE IDENTITY VERIFICATION
// ==========================================

export async function verifyTestDatabase() {
  if (!environment.isTest) {
    throw new Error("Database verification requires local test mode.");
  }

  const [connection] = await prisma.$queryRaw`
    SELECT
      current_database() AS database_name,
      current_user AS database_user,
      host(inet_server_addr()) AS server_address,
      inet_server_port() AS server_port
  `;

  if (
    connection.database_name !== "freedom_dance_studio_test" ||
    connection.database_user !== "freedom_test_user" ||
    connection.server_address !== "127.0.0.1" ||
    Number(connection.server_port) !== 5432
  ) {
    throw new Error("Actual database identity verification failed.");
  }

  console.log("[PASS] Actual local database identity verified.");

  return connection;
}

// ==========================================
// EXPORT
// ==========================================

export async function verifyDatabaseReadiness() {
  await prisma.$queryRaw`SELECT 1`;
  await prisma.user.findFirst({
    select: { id: true }
  });
}

export default prisma;
