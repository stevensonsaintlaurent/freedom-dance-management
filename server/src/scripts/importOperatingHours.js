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

const EXPECTED_ROOMS = ["Room 1", "Room 2"];

// ==========================================
// WEEKLY OPERATING HOURS
// ==========================================

const weeklyOperatingHours = [
  {
    dayOfWeek: "MONDAY",
    opensAtMinutes: 540,
    closesAtMinutes: 1260,
  },
  {
    dayOfWeek: "TUESDAY",
    opensAtMinutes: 540,
    closesAtMinutes: 1260,
  },
  {
    dayOfWeek: "WEDNESDAY",
    opensAtMinutes: 540,
    closesAtMinutes: 1260,
  },
  {
    dayOfWeek: "THURSDAY",
    opensAtMinutes: 540,
    closesAtMinutes: 1260,
  },
  {
    dayOfWeek: "FRIDAY",
    opensAtMinutes: 540,
    closesAtMinutes: 1260,
  },
  {
    dayOfWeek: "SATURDAY",
    opensAtMinutes: 540,
    closesAtMinutes: 1140,
  },
];

// Sunday is closed.
// No operating window is created.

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
// FORMAT TIME
// ==========================================

function formatTime(minutes) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;

  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

// ==========================================
// VALIDATE OPERATING HOURS
// ==========================================

function validateOperatingHours() {
  const days = new Set();

  for (const hours of weeklyOperatingHours) {
    if (days.has(hours.dayOfWeek)) {
      throw new Error(`Duplicate operating day: ${hours.dayOfWeek}`);
    }

    days.add(hours.dayOfWeek);

    if (
      !Number.isInteger(hours.opensAtMinutes) ||
      !Number.isInteger(hours.closesAtMinutes) ||
      hours.opensAtMinutes < 0 ||
      hours.closesAtMinutes > 1440 ||
      hours.opensAtMinutes >= hours.closesAtMinutes
    ) {
      throw new Error(`Invalid operating hours: ${hours.dayOfWeek}`);
    }
  }
}

// ==========================================
// IMPORT OPERATING HOURS
// ==========================================

async function importOperatingHours() {
  validateOperatingHours();

  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("LOCAL OPERATING HOURS IMPORT");
  console.log("==========================================");

  console.log("[Mode]", APPLY ? "APPLY" : "PREVIEW");

  const summary = await prisma.$transaction(
    async (db) => {
      if (!APPLY) {
        await db.$executeRaw`SET TRANSACTION READ ONLY`;
      }

      await verifyDatabase(db);

      const rooms = await db.studioRoom.findMany({
        where: {
          isActive: true,
        },

        include: {
          operatingHours: true,
        },

        orderBy: {
          name: "asc",
        },
      });

      // ======================================
      // VERIFY EXPECTED STUDIO ROOMS
      // ======================================

      if (
        rooms.length !== EXPECTED_ROOMS.length ||
        !EXPECTED_ROOMS.every((name) =>
          rooms.some((room) => room.name === name),
        )
      ) {
        throw new Error(
          "Expected exactly two active studio rooms: Room 1 and Room 2.",
        );
      }

      let created = 0;
      let planned = 0;
      let skipped = 0;

      const results = [];

      for (const room of rooms) {
        console.log(`\n${room.name}`);
        console.log("--------------------------------");

        // ====================================
        // PRESERVE EXISTING CUSTOM SCHEDULES
        // ====================================

        if (room.operatingHours.length > 0) {
          skipped++;

          console.log("Operating hours already configured. Preserving.");

          console.table(
            room.operatingHours.map((hours) => ({
              day: hours.dayOfWeek,
              opens: formatTime(hours.opensAtMinutes),
              closes: formatTime(hours.closesAtMinutes),
            })),
          );

          results.push({
            room: room.name,
            existingWindows: room.operatingHours.length,
            newWindows: 0,
            action: "PRESERVE",
          });

          continue;
        }

        // ====================================
        // DISPLAY PROPOSED SCHEDULE
        // ====================================

        console.table(
          weeklyOperatingHours.map((hours) => ({
            day: hours.dayOfWeek,
            opens: formatTime(hours.opensAtMinutes),
            closes: formatTime(hours.closesAtMinutes),
          })),
        );

        console.log("SUNDAY: CLOSED");

        // ====================================
        // PREVIEW MODE
        // ====================================

        if (!APPLY) {
          planned += weeklyOperatingHours.length;

          results.push({
            room: room.name,
            existingWindows: 0,
            newWindows: weeklyOperatingHours.length,
            action: "WOULD CREATE",
          });

          continue;
        }

        // ====================================
        // APPLY MODE
        // ====================================

        const result = await db.roomOperatingHours.createMany({
          data: weeklyOperatingHours.map((hours) => ({
            roomId: room.id,
            ...hours,
          })),

          skipDuplicates: true,
        });

        if (result.count !== weeklyOperatingHours.length) {
          throw new Error(
            `Unexpected number of operating windows created for ${room.name}.`,
          );
        }

        created += result.count;

        results.push({
          room: room.name,
          existingWindows: 0,
          newWindows: result.count,
          action: "CREATED",
        });
      }

      console.log("\nROOM OPERATING HOURS RESULTS");

      console.table(results);

      return {
        activeRooms: rooms.length,
        operatingWindowsCreated: created,
        operatingWindowsPlanned: planned,
        existingSchedulesPreserved: skipped,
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

  console.log("\nOPERATING HOURS IMPORT SUMMARY");

  console.table({
    mode: APPLY ? "APPLY" : "PREVIEW",
    ...summary,
  });

  if (!APPLY) {
    console.log("\nPreview completed.");
    console.log("No database records modified.");

    console.log("Use --apply to create missing local operating hours.");
  } else {
    console.log("\nOperating hours initialization committed.");
  }
}

// ==========================================
// EXECUTION
// ==========================================

importOperatingHours()
  .catch((error) => {
    console.error("[FAIL] Operating hours import:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("[Database] Connection closed.");
  });
