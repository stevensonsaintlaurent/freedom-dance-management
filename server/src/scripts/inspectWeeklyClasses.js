import environment from "../config/env.js";

// ==========================================
// LOCAL TEST ENVIRONMENT PROTECTION
// ==========================================

if (!environment.isTest) {
  console.error("[Safety] Local test mode is required.");
  process.exit(1);
}

const { default: prisma } = await import("../lib/prisma.js");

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
// FORMAT CLASS TIME
// ==========================================

function formatTime(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  const remaining = String(minutes % 60).padStart(2, "0");

  return `${hours}:${remaining}`;
}

// ==========================================
// INSPECT WEEKLY CLASSES
// ==========================================

async function main() {
  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("LOCAL WEEKLY CLASS INSPECTION");
  console.log("==========================================");

  await prisma.$transaction(
    async (db) => {
      await db.$executeRaw`SET TRANSACTION READ ONLY`;

      await verifyDatabase(db);

      const classes = await db.weeklyClass.findMany({
        include: {
          instructor: {
            select: {
              firstName: true,
              lastName: true,
            },
          },

          room: {
            select: {
              name: true,
            },
          },

          _count: {
            select: {
              bookings: true,
            },
          },
        },

        orderBy: [{ dayOfWeek: "asc" }, { startTimeMinutes: "asc" }],
      });

      console.log("\nEXISTING WEEKLY CLASSES\n");

      console.table(
        classes.map((item) => ({
          id: item.id,
          title: item.title,
          day: item.dayOfWeek,
          time: formatTime(item.startTimeMinutes),

          instructor: item.instructor
            ? `${item.instructor.firstName} ${item.instructor.lastName}`
            : "Unassigned",

          room: item.room?.name || "Unassigned",

          bookings: item._count.bookings,

          active: item.isActive,
        })),
      );

      console.log("\nCLASS SUMMARY");

      console.table({
        totalClasses: classes.length,

        activeClasses: classes.filter((item) => item.isActive).length,

        inactiveClasses: classes.filter((item) => !item.isActive).length,

        assignedRooms: classes.filter((item) => Boolean(item.room)).length,

        unassignedRooms: classes.filter((item) => !item.room).length,

        totalBookings: classes.reduce(
          (total, item) => total + item._count.bookings,
          0,
        ),
      });

      if (classes.length === 0) {
        console.log("[INFO] No weekly classes exist in the local database.");
      }
    },
    {
      isolationLevel: "RepeatableRead",
      maxWait: 10000,
      timeout: 30000,
    },
  );

  console.log("\nRead-only inspection completed.");
  console.log("No database records modified.");
}

// ==========================================
// EXECUTION
// ==========================================

main()
  .catch((error) => {
    console.error("[FAIL] Class inspection:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("[Database] Connection closed.");
  });
