import environment from "../config/env.js";

// ==========================================
// LOCAL TEST ENVIRONMENT PROTECTION
// ==========================================

if (!environment.isTest) {
  console.error("[Safety] Local test mode is required.");
  process.exit(1);
}

const { default: prisma } = await import("../lib/prisma.js");

const APPLY = process.argv.includes("--apply");

// ==========================================
// DEFAULT RENTAL POLICIES
// ==========================================

const defaultPolicies = {
  minimumMinutes: 60,
  billingIncrementMinutes: 60,
  depositBasisPoints: 5000,
  depositRefundable: false,
  cleaningFeeCents: 0,
  requiresQuote: false,
  isActive: true,
};

// ==========================================
// RENTAL PRICING RULES
// ==========================================

const pricingRules = [
  // WEEKDAY PRICING

  {
    name: "Weekday Morning",
    scope: "SINGLE_ROOM",
    dayType: "WEEKDAY",
    startTimeMinutes: 540,
    endTimeMinutes: 720,
    hourlyRateCents: 2000,
  },
  {
    name: "Weekday Afternoon",
    scope: "SINGLE_ROOM",
    dayType: "WEEKDAY",
    startTimeMinutes: 720,
    endTimeMinutes: 1080,
    hourlyRateCents: 3000,
  },
  {
    name: "Weekday Evening",
    scope: "SINGLE_ROOM",
    dayType: "WEEKDAY",
    startTimeMinutes: 1080,
    endTimeMinutes: 1260,
    hourlyRateCents: 5000,
  },

  // WEEKEND PRICING

  {
    name: "Weekend Morning",
    scope: "SINGLE_ROOM",
    dayType: "WEEKEND",
    startTimeMinutes: 540,
    endTimeMinutes: 720,
    hourlyRateCents: 3000,
  },
  {
    name: "Weekend Afternoon",
    scope: "SINGLE_ROOM",
    dayType: "WEEKEND",
    startTimeMinutes: 720,
    endTimeMinutes: 1080,
    hourlyRateCents: 4000,
  },
  {
    name: "Weekend Evening",
    scope: "SINGLE_ROOM",
    dayType: "WEEKEND",
    startTimeMinutes: 1080,
    endTimeMinutes: 1260,
    hourlyRateCents: 7000,
  },

  // ENTIRE STUDIO

  {
    name: "Entire Studio Rental",
    description: "Exclusive access to both studio rooms.",
    scope: "ENTIRE_STUDIO",
    dayType: "EVERY_DAY",
    startTimeMinutes: 540,
    endTimeMinutes: 1260,
    hourlyRateCents: 12000,
  },

  // LARGE GROUP RENTAL

  {
    name: "Large Group Rental",
    description: "Large group rental with a mandatory one-time cleaning fee.",
    scope: "LARGE_GROUP",
    dayType: "EVERY_DAY",
    startTimeMinutes: 540,
    endTimeMinutes: 1260,
    hourlyRateCents: 12000,
    cleaningFeeCents: 12000,
    minimumGuestCount: null,
  },

  // AFTER-HOURS RENTALS

  {
    name: "Single Room After Hours",
    scope: "SINGLE_ROOM",
    dayType: "EVERY_DAY",
    startTimeMinutes: 1260,
    endTimeMinutes: 1440,
    hourlyRateCents: null,
    requiresQuote: true,
  },
  {
    name: "Entire Studio After Hours",
    scope: "ENTIRE_STUDIO",
    dayType: "EVERY_DAY",
    startTimeMinutes: 1260,
    endTimeMinutes: 1440,
    hourlyRateCents: null,
    requiresQuote: true,
  },
  {
    name: "Large Group After Hours",
    scope: "LARGE_GROUP",
    dayType: "EVERY_DAY",
    startTimeMinutes: 1260,
    endTimeMinutes: 1440,
    hourlyRateCents: null,
    requiresQuote: true,
    cleaningFeeCents: 12000,
    minimumGuestCount: null,
  },
];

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
}

// ==========================================
// FORMAT HELPERS
// ==========================================

function formatTime(minutes) {
  if (minutes === 1440) {
    return "12:00 AM (+1 day)";
  }

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  return `${hours % 12 || 12}:${String(mins).padStart(
    2,
    "0",
  )} ${hours >= 12 ? "PM" : "AM"}`;
}

function formatMoney(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function formatRate(rule) {
  if (rule.requiresQuote) {
    return "Custom Quote";
  }

  if (rule.hourlyRateCents == null) {
    return "Not configured";
  }

  return `${formatMoney(rule.hourlyRateCents)}/hr`;
}

function getRuleKey(rule) {
  return [
    rule.scope,
    rule.dayType,
    rule.startTimeMinutes,
    rule.endTimeMinutes,
  ].join(":");
}

// ==========================================
// VALIDATE PRICING CONFIGURATION
// ==========================================

function validatePricingRules() {
  const keys = new Set();

  for (const input of pricingRules) {
    const rule = {
      ...defaultPolicies,
      ...input,
    };

    const key = getRuleKey(rule);

    if (keys.has(key)) {
      throw new Error(`Duplicate pricing rule: ${rule.name}`);
    }

    keys.add(key);

    if (
      !Number.isInteger(rule.startTimeMinutes) ||
      !Number.isInteger(rule.endTimeMinutes) ||
      rule.startTimeMinutes < 0 ||
      rule.endTimeMinutes > 1440 ||
      rule.startTimeMinutes >= rule.endTimeMinutes
    ) {
      throw new Error(`Invalid pricing window: ${rule.name}`);
    }

    if (
      !rule.requiresQuote &&
      (!Number.isInteger(rule.hourlyRateCents) || rule.hourlyRateCents <= 0)
    ) {
      throw new Error(`Invalid hourly rate: ${rule.name}`);
    }

    if (rule.requiresQuote && rule.hourlyRateCents !== null) {
      throw new Error(`Invalid quote configuration: ${rule.name}`);
    }

    if (!Number.isInteger(rule.cleaningFeeCents) || rule.cleaningFeeCents < 0) {
      throw new Error(`Invalid cleaning fee: ${rule.name}`);
    }

    if (
      !Number.isInteger(rule.depositBasisPoints) ||
      rule.depositBasisPoints < 0 ||
      rule.depositBasisPoints > 10000
    ) {
      throw new Error(`Invalid deposit policy: ${rule.name}`);
    }

    if (
      !Number.isInteger(rule.minimumMinutes) ||
      !Number.isInteger(rule.billingIncrementMinutes) ||
      rule.minimumMinutes <= 0 ||
      rule.billingIncrementMinutes <= 0
    ) {
      throw new Error(`Invalid billing policy: ${rule.name}`);
    }
  }

  console.log("[PASS] Default pricing configuration validated.");
}

// ==========================================
// IMPORT RENTAL PRICING
// ==========================================

async function main() {
  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("LOCAL RENTAL PRICING IMPORT");
  console.log("==========================================");

  console.log("[Mode]", APPLY ? "APPLY" : "PREVIEW");

  validatePricingRules();

  const summary = await prisma.$transaction(
    async (db) => {
      if (!APPLY) {
        await db.$executeRaw`SET TRANSACTION READ ONLY`;
      }

      await verifyDatabase(db);

      const existingRules = await db.rentalPricingRule.findMany();

      const existingByKey = new Map(
        existingRules.map((rule) => [getRuleKey(rule), rule]),
      );

      let created = 0;
      let preserved = 0;
      let planned = 0;

      const results = [];

      for (const input of pricingRules) {
        const rule = {
          ...defaultPolicies,
          ...input,
        };

        const existing = existingByKey.get(getRuleKey(rule));

        // ====================================
        // PRESERVE EXISTING MANAGER PRICING
        // ====================================

        if (existing) {
          preserved++;

          results.push({
            name: existing.name,
            currentRate: formatRate(existing),
            defaultRate: formatRate(rule),
            action: "PRESERVE",
          });

          continue;
        }

        // ====================================
        // PREVIEW MISSING PRICING RULES
        // ====================================

        if (!APPLY) {
          planned++;

          results.push({
            name: rule.name,
            currentRate: "Not configured",
            defaultRate: formatRate(rule),
            action: "WOULD CREATE",
          });

          continue;
        }

        // ====================================
        // CREATE ONLY MISSING PRICING RULES
        // ====================================

        const result = await db.rentalPricingRule.create({
          data: rule,
        });

        created++;

        results.push({
          name: result.name,
          currentRate: formatRate(result),
          defaultRate: formatRate(rule),
          action: "CREATED",
        });
      }

      console.log("\nPRICING IMPORT RESULTS");

      console.table(results);

      // ======================================
      // FINAL DATABASE CONFIGURATION
      // ======================================

      const rules = await db.rentalPricingRule.findMany({
        orderBy: [
          { scope: "asc" },
          { dayType: "asc" },
          { startTimeMinutes: "asc" },
        ],
      });

      console.log("\nEXISTING RENTAL PRICING");

      console.table(
        rules.map((rule) => ({
          name: rule.name,
          scope: rule.scope,
          day: rule.dayType,
          from: formatTime(rule.startTimeMinutes),
          to: formatTime(rule.endTimeMinutes),
          rate: formatRate(rule),
          cleaning: formatMoney(rule.cleaningFeeCents),
          deposit: `${rule.depositBasisPoints / 100}%`,
          refundable: rule.depositRefundable,
          minimumMinutes: rule.minimumMinutes,
          billingIncrement: rule.billingIncrementMinutes,
          status: rule.isActive ? "ACTIVE" : "INACTIVE",
        })),
      );

      const finalKeys = new Set(rules.map(getRuleKey));

      const missingRules = pricingRules.filter(
        (rule) => !finalKeys.has(getRuleKey(rule)),
      );

      if (APPLY && missingRules.length > 0) {
        throw new Error(
          `Missing pricing rules: ${missingRules
            .map((rule) => rule.name)
            .join(", ")}`,
        );
      }

      return {
        expectedRules: pricingRules.length,
        existingRules: existingRules.length,
        created,
        preserved,
        planned,
        totalRules: rules.length,
        activeRules: rules.filter((rule) => rule.isActive).length,
        inactiveRules: rules.filter((rule) => !rule.isActive).length,
        remainingMissing: missingRules.length,
      };
    },
    {
      isolationLevel: "Serializable",
      maxWait: 10000,
      timeout: 30000,
    },
  );

  // ==========================================
  // FINAL SUMMARY
  // ==========================================

  console.log("\nRENTAL PRICING IMPORT SUMMARY");

  console.table({
    mode: APPLY ? "APPLY" : "PREVIEW",
    ...summary,
  });

  if (!APPLY) {
    console.log("\nPreview completed.");
    console.log("No database records modified.");
    console.log("Use --apply to create missing pricing rules.");
  } else {
    console.log("\nRental pricing initialization committed.");
  }
}

// ==========================================
// EXECUTION
// ==========================================

main()
  .catch((error) => {
    console.error("[FAIL] Rental pricing import:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("[Database] Connection closed.");
  });
