import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";
import { fileURLToPath } from "node:url";

// ==========================================
// ENVIRONMENT SELECTION
// ==========================================

const isTest = process.env.NODE_ENV === "test";

const envFile = isTest ? ".env.test" : ".env";

const envPath = fileURLToPath(new URL(`./${envFile}`, import.meta.url));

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
  throw new Error("Test mode must be selected before running Prisma.");
}

// ==========================================
// DATABASE CONFIGURATION
// ==========================================

let databaseUrl = env("DATABASE_URL");

// ==========================================
// LOCAL TEST DATABASE SAFETY
// ==========================================

if (isTest) {
  let url: URL;

  try {
    url = new URL(result.parsed!.DATABASE_URL);
  } catch {
    throw new Error("Invalid test database connection string.");
  }

  const validProtocol = ["postgresql:", "postgres:"].includes(url.protocol);

  const validHost = ["localhost", "127.0.0.1"].includes(url.hostname);

  const validDatabase = url.pathname === "/freedom_dance_studio_test";

  const validUser = url.username === "freedom_test_user";

  const validPort = url.port === "5432";

  const validPassword = Boolean(url.password);

  const validParameters = [...url.searchParams.entries()].every(
    ([key, value]) => key === "schema" && value === "public",
  );

  if (
    !validProtocol ||
    !validHost ||
    !validDatabase ||
    !validUser ||
    !validPort ||
    !validPassword ||
    !validParameters
  ) {
    throw new Error(
      "Safety check failed: Prisma test mode requires the isolated local PostgreSQL database.",
    );
  }

  // Use the explicit local IPv4 address.

  url.hostname = "127.0.0.1";

  databaseUrl = url.toString();

  process.env.DATABASE_URL = databaseUrl;

  console.log("[Prisma] LOCAL TEST MODE");

  console.log("[Prisma] Database: freedom_dance_studio_test");

  console.log("[Prisma] Host: 127.0.0.1:5432");

  console.log("[Prisma] Local database configuration verified.");
} else {
  console.log("[Prisma] Using default database configuration.");
}

// ==========================================
// PRISMA CONFIGURATION
// ==========================================

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrations: {
    path: "prisma/migrations",
  },

  datasource: {
    url: databaseUrl,
  },
});
