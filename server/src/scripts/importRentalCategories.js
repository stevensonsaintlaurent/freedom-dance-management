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
// RENTAL CATEGORIES
// ==========================================

const categories = [
  {
    name: "Private Event",
    description: "Private celebrations and special events.",
  },
  {
    name: "Birthday Party",
    description: "Birthday celebrations for children and adults.",
  },
  {
    name: "Wedding Event",
    description: "Wedding celebrations and wedding rehearsals.",
  },
  {
    name: "Dance Class",
    description: "Group dance classes of any dance style.",
  },
  {
    name: "Private Lesson",
    description: "Individual and couples private lessons.",
  },
  {
    name: "Independent Instructor",
    description: "Studio rental for independent instructors.",
  },
  {
    name: "Workshop",
    description: "Dance, fitness, and educational workshops.",
  },
  {
    name: "Dance Social",
    description: "Social dancing and community dance events.",
  },
  {
    name: "Personal Practice",
    description: "Individual or group dance practice.",
  },
  {
    name: "Music Rehearsal",
    description: "Band rehearsals and musical activities.",
  },
  {
    name: "Fitness Class",
    description: "Fitness, yoga, Zumba, and wellness activities.",
  },
  {
    name: "Photography and Video",
    description: "Photography, filming, and content creation.",
  },
  {
    name: "Business Meeting",
    description: "Professional meetings and team activities.",
  },
  {
    name: "Corporate Event",
    description: "Corporate gatherings and private functions.",
  },
  {
    name: "Community Event",
    description: "Community gatherings and nonprofit activities.",
  },
  {
    name: "Audition",
    description: "Dance, music, acting, and performance auditions.",
  },
  {
    name: "Performance",
    description: "Live music, dance, and artistic performances.",
  },
  {
    name: "Other",
    description: "Other activities subject to studio approval.",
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
// IMPORT RENTAL CATEGORIES
// ==========================================

async function main() {
  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("LOCAL RENTAL CATEGORY IMPORT");
  console.log("==========================================");

  console.log("[Mode]", APPLY ? "APPLY" : "PREVIEW");

  const summary = await prisma.$transaction(
    async (db) => {
      if (!APPLY) {
        await db.$executeRaw`SET TRANSACTION READ ONLY`;
      }

      await verifyDatabase(db);

      const existingCategories = await db.rentalCategory.findMany({
        orderBy: {
          name: "asc",
        },
      });

      const existingNames = new Set(
        existingCategories.map((category) => category.name),
      );

      const missingCategories = categories.filter(
        (category) => !existingNames.has(category.name),
      );

      console.log("\nCATEGORY IMPORT PLAN");

      console.table(
        categories.map((category) => ({
          name: category.name,
          action: existingNames.has(category.name)
            ? "PRESERVE"
            : APPLY
              ? "CREATE"
              : "WOULD CREATE",
        })),
      );

      let created = 0;

      // ======================================
      // CREATE ONLY MISSING CATEGORIES
      // ======================================

      if (APPLY && missingCategories.length > 0) {
        const result = await db.rentalCategory.createMany({
          data: missingCategories.map((category) => ({
            ...category,
            isActive: true,
          })),

          skipDuplicates: true,
        });

        created = result.count;
      }

      // ======================================
      // VERIFY FINAL CATEGORY CONFIGURATION
      // ======================================

      const rentalCategories = await db.rentalCategory.findMany({
        orderBy: {
          name: "asc",
        },
      });

      const finalNames = new Set(
        rentalCategories.map((category) => category.name),
      );

      const remainingMissing = categories.filter(
        (category) => !finalNames.has(category.name),
      );

      if (APPLY && remainingMissing.length > 0) {
        throw new Error(
          `Missing categories: ${remainingMissing
            .map((category) => category.name)
            .join(", ")}`,
        );
      }

      console.log("\nEXISTING RENTAL CATEGORIES");

      console.table(
        rentalCategories.map((category) => ({
          id: category.id,
          name: category.name,
          status: category.isActive ? "ACTIVE" : "INACTIVE",
        })),
      );

      const activeCount = rentalCategories.filter(
        (category) => category.isActive,
      ).length;

      return {
        expectedCategories: categories.length,
        existingCategories: existingCategories.length,
        categoriesPreserved: categories.length - missingCategories.length,
        categoriesPlanned: APPLY ? 0 : missingCategories.length,
        categoriesCreated: created,
        totalCategories: rentalCategories.length,
        activeCategories: activeCount,
        inactiveCategories: rentalCategories.length - activeCount,
        remainingMissing: remainingMissing.length,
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

  console.log("\nRENTAL CATEGORY IMPORT SUMMARY");

  console.table({
    mode: APPLY ? "APPLY" : "PREVIEW",
    ...summary,
  });

  if (!APPLY) {
    console.log("\nPreview completed.");
    console.log("No database records modified.");
    console.log("Use --apply to create missing categories.");
  } else {
    console.log("\nRental category initialization committed.");
  }
}

// ==========================================
// EXECUTION
// ==========================================

main()
  .catch((error) => {
    console.error("[FAIL] Rental category import:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("[Database] Connection closed.");
  });
