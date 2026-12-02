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
// STUDIO ROOM CONFIGURATION
// ==========================================

const rooms = [
  {
    name: "Room 1",
    description:
      "Multipurpose studio space available for private events, dance classes, private lessons, workshops, rehearsals, fitness classes, and other activities.",
  },
  {
    name: "Room 2",
    description:
      "Multipurpose studio space available for private events, dance classes, private lessons, workshops, rehearsals, fitness classes, and other activities.",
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
// INITIALIZE STUDIO ROOMS
// ==========================================

async function main() {
  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("LOCAL STUDIO ROOM INITIALIZATION");
  console.log("==========================================");

  console.log("[Mode]", APPLY ? "APPLY" : "PREVIEW");

  const summary = await prisma.$transaction(
    async (db) => {
      if (!APPLY) {
        await db.$executeRaw`SET TRANSACTION READ ONLY`;
      }

      await verifyDatabase(db);

      let created = 0;
      let preserved = 0;
      let planned = 0;

      const results = [];

      for (const room of rooms) {
        const existing = await db.studioRoom.findUnique({
          where: {
            name: room.name,
          },
        });

        // Preserve existing rooms and their configuration.

        if (existing) {
          preserved++;

          results.push({
            id: existing.id,
            name: existing.name,
            capacity: existing.capacity ?? "Not configured",
            active: existing.isActive,
            action: "PRESERVE",
          });

          continue;
        }

        // Preview without creating records.

        if (!APPLY) {
          planned++;

          results.push({
            id: "Not created",
            name: room.name,
            capacity: "Not configured",
            active: true,
            action: "WOULD CREATE",
          });

          continue;
        }

        // Create only missing rooms.

        const result = await db.studioRoom.create({
          data: {
            name: room.name,
            description: room.description,
            isActive: true,
          },
        });

        created++;

        results.push({
          id: result.id,
          name: result.name,
          capacity: result.capacity ?? "Not configured",
          active: result.isActive,
          action: "CREATED",
        });
      }

      console.log("\nROOM INITIALIZATION RESULTS");

      console.table(results);

      const studioRooms = await db.studioRoom.findMany({
        orderBy: {
          name: "asc",
        },
      });

      console.log("\nEXISTING STUDIO ROOMS");

      console.table(
        studioRooms.map((room) => ({
          id: room.id,
          name: room.name,
          capacity: room.capacity ?? "Not configured",
          status: room.isActive ? "ACTIVE" : "INACTIVE",
        })),
      );

      return {
        created,
        preserved,
        planned,
        totalRooms: studioRooms.length,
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

  console.log("\nROOM INITIALIZATION SUMMARY");

  console.table({
    mode: APPLY ? "APPLY" : "PREVIEW",
    ...summary,
  });

  if (!APPLY) {
    console.log("\nPreview completed.");
    console.log("No database records modified.");

    console.log("Use --apply to create missing local studio rooms.");
  } else {
    console.log("\nStudio room initialization committed.");
  }
}

// ==========================================
// EXECUTION
// ==========================================

main()
  .catch((error) => {
    console.error("[FAIL] Studio room initialization:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("[Database] Connection closed.");
  });
