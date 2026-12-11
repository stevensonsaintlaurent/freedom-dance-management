import environment from "./config/env.js";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import prisma, { verifyTestDatabase, verifyDatabaseReadiness } from "./lib/prisma.js";

// ==========================================
// ROUTES
// ==========================================

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import weeklyClassRoutes from "./routes/weeklyClassRoutes.js";
import weeklyBookingRoutes from "./routes/weeklyBookingRoutes.js";
import cancellationRoutes from "./routes/cancellationRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import rentalCategoryRoutes from "./routes/rentalCategoryRoutes.js";
import rentalPricingRoutes from "./routes/rentalPricingRoutes.js";
import availabilityRoutes from "./routes/availabilityRoutes.js";
import operatingHoursRoutes from "./routes/operatingHoursRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import notificationPreferenceRoutes from "./routes/notificationPreferenceRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import membershipPlanRoutes from "./routes/membershipPlanRoutes.js";
import membershipRoutes from "./routes/membershipRoutes.js";
import stripeWebhookRoutes from "./routes/stripeWebhookRoutes.js";
import stripeCheckoutRoutes from "./routes/stripeCheckoutRoutes.js";
// ==========================================
// MIDDLEWARE
// ==========================================

import { errorMiddleware } from "./middleware/errorMiddleware.js";

// ==========================================
// BACKGROUND WORKERS
// ==========================================

import {
  startNotificationWorker,
  stopNotificationWorker,
} from "./jobs/notificationWorker.js";

// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

const app = express();

app.disable("x-powered-by");

if (environment.isProduction) {
  app.use(helmet());
}

const PORT = environment.port;
const CLIENT_URL = environment.clientUrl;

let server = null;
let shuttingDown = false;
let testDatabaseVerified = false;

if (environment.isProduction) {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);

app.use("/api/payments/stripe/webhook", stripeWebhookRoutes);

if (environment.isProduction) {
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  app.use("/api", (req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      return next();
    }

    if (req.get("origin") !== CLIENT_URL) {
      return res.status(403).json({
        success: false,
        message: "Request origin not allowed"
      });
    }

    next();
  });

  app.use("/api", rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please try again later."
    }
  }));

  app.use("/api/auth", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    skip: (req) => ["GET", "HEAD", "OPTIONS"].includes(req.method),
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many authentication requests."
    }
  }));
}

app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Freedom Dance Studio API",
  });
});

app.get("/api/ready", async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    await verifyDatabaseReadiness();

    return res.json({
      success: true,
      database: "ready"
    });
  } catch {
    return res.status(503).json({
      success: false,
      database: "unavailable"
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Freedom Dance Studio API is running!",

    ...(environment.isTest
      ? {
          environment: "test",
          databaseVerified: testDatabaseVerified,
          stripeSandbox: environment.stripeSandbox,
          emailEnabled: environment.emailEnabled,
          smsEnabled: environment.smsEnabled,
          aiEnabled: environment.aiEnabled,
          stripeEnabled: environment.stripeEnabled,
          paymentsEnabled: environment.paymentsEnabled,
          notificationWorkerEnabled: environment.notificationWorkerEnabled,
        }
      : {}),
  });
});

// ==========================================
// AUTHENTICATION AND USERS
// ==========================================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/staff", staffRoutes);

// ==========================================
// DANCE CLASS MANAGEMENT
// ==========================================

app.use("/api/classes", classRoutes);
app.use("/api/weekly-classes", weeklyClassRoutes);
app.use("/api/weekly-bookings", weeklyBookingRoutes);
app.use("/api/cancellations", cancellationRoutes);
app.use("/api/attendance", attendanceRoutes);

// ==========================================
// STUDIO RENTAL MANAGEMENT
// ==========================================

app.use("/api/rooms", roomRoutes);
app.use("/api/rental-categories", rentalCategoryRoutes);
app.use("/api/rental-pricing", rentalPricingRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/operating-hours", operatingHoursRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/payments/stripe", stripeCheckoutRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/membership-plans", membershipPlanRoutes);
app.use("/api/memberships", membershipRoutes);



// ==========================================
// EVENT MANAGEMENT
// ==========================================

app.use("/api/events", eventRoutes);

// ==========================================
// NOTIFICATION MANAGEMENT
// ==========================================

app.use("/api/notifications", notificationRoutes);

app.use("/api/notification-preferences", notificationPreferenceRoutes);

// ==========================================
// ERROR HANDLING
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(errorMiddleware);

// ==========================================
// VERIFY TEST ENVIRONMENT SAFETY
// ==========================================

async function verifyStartupSafety() {
  if (!environment.isTest) {
    return;
  }

  console.log("\n==========================================");
  console.log("LOCAL TEST STARTUP SAFETY CHECK");
  console.log("==========================================");

  if (PORT !== 5001) {
    throw new Error("Invalid local test server port.");
  }

  if (CLIENT_URL !== "http://localhost:5173") {
    throw new Error("Invalid local test client URL.");
  }

  const externalServices = {
    email: environment.emailEnabled,
    sms: environment.smsEnabled,
    ai: environment.aiEnabled,
    stripe: environment.stripeEnabled,
    payments: environment.paymentsEnabled,
    notificationWorker: environment.notificationWorkerEnabled,
  };

  for (const [service, enabled] of Object.entries(externalServices)) {
    const expected =
      ["stripe", "payments"].includes(service)
        ? environment.stripeSandbox
        : false;

    if (enabled !== expected) {
      throw new Error(`Unsafe test configuration: ${service} is not disabled.`);
    }

    console.log(`[PASS] ${service}: ${expected ? "sandbox only" : "disabled"}`);
  }

  const externalFlags = [
    "EMAIL_ENABLED",
    "SMS_ENABLED",
    "AI_ENABLED",
    "STRIPE_ENABLED",
    "PAYMENTS_ENABLED",
    "NOTIFICATION_WORKER_ENABLED",
  ];

  for (const flag of externalFlags) {
    const expected =
      ["STRIPE_ENABLED", "PAYMENTS_ENABLED"].includes(flag)
        ? String(environment.stripeSandbox)
        : "false";

    if (process.env[flag] !== expected) {
      throw new Error(`Unsafe environment flag: ${flag}`);
    }
  }

  // Verify the actual PostgreSQL connection.

  await verifyTestDatabase();

  testDatabaseVerified = true;

  console.log("[PASS] Test server port verified.");
  console.log("[PASS] Test client URL verified.");
  console.log("[PASS] External service flags verified.");
  console.log("[PASS] Startup safety verification completed.");
}

// ==========================================
// SERVER STARTUP
// ==========================================

async function startServer() {
  // Do not accept requests until test safety
  // verification has completed successfully.

  await verifyStartupSafety();

  if (environment.isProduction) {
    await verifyDatabaseReadiness();
    console.log("[PASS] Production database readiness");
  }

  await new Promise((resolve, reject) => {
    const onListening = () => {
      server.removeListener("error", reject);
      resolve();
    };

    server = environment.isTest
      ? app.listen(PORT, "127.0.0.1", onListening)
      : app.listen(PORT, onListening);

    server.once("error", reject);
  });

  console.log("");
  console.log("==========================================");
  console.log(" FREEDOM DANCE STUDIO API");
  console.log("==========================================");

  console.log(
    ` Server: http://${environment.isTest ? "127.0.0.1" : "localhost"}:${PORT}`,
  );

  console.log(` Environment: ${environment.nodeEnv}`);
  console.log(` Client: ${CLIENT_URL}`);

  if (environment.isTest) {
    console.log(" Database: Local PostgreSQL");
    console.log(" Database verified: YES");
    console.log(" External services:", environment.stripeSandbox ? "STRIPE SANDBOX ONLY" : "DISABLED");
  }

  console.log("==========================================");
  console.log("");

  if (environment.isTest) {
    console.log("[Notification Worker] Disabled in test mode");
  } else {
    if (environment.notificationWorkerEnabled) {
      startNotificationWorker();
    }
  }
}

// ==========================================
// GRACEFUL SHUTDOWN
// ==========================================

async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  console.log(`\n${signal}: shutting down...`);

  const forceShutdown = setTimeout(() => {
    console.error("Graceful shutdown timed out.");
    process.exit(1);
  }, 30000);

  try {
    await Promise.all([
      stopNotificationWorker(),

      new Promise((resolve, reject) => {
        if (!server || !server.listening) {
          resolve();
          return;
        }

        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      }),
    ]);

    await prisma.$disconnect();

    clearTimeout(forceShutdown);

    console.log("Server shut down successfully.");

    process.exit(exitCode);
  } catch (error) {
    clearTimeout(forceShutdown);

    console.error("Shutdown error:", error.message);

    process.exit(1);
  }
}

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

try {
  await startServer();

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
} catch (error) {
  console.error(
    "[STARTUP FAILED]",
    error.code || "STARTUP_ERROR",
    error.message,
  );

  await shutdown("Startup failure", 1);
}

