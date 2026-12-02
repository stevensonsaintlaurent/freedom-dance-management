import environment from "../config/env.js";

// ==========================================
// LOCAL TEST ENVIRONMENT PROTECTION
// ==========================================

if (!environment.isTest) {
  console.error("[Safety] This script is restricted to local test mode.");

  console.error("[Safety] No database changes were made.");

  process.exit(1);
}

// Import Prisma only after verifying test mode.
const { default: prisma } = await import("../lib/prisma.js");

// ==========================================
// SCRIPT CONFIGURATION
// ==========================================

const APPLY = process.argv.includes("--apply");

const EXPECTED_DATABASE = "freedom_dance_studio_test";

const EXPECTED_USER = "freedom_test_user";

const TEST_CLASSES = [
  {
    id: "1a0ee23e-0331-4236-829d-3aa36f1d99e6",
    title: "Bachata",
  },
  {
    id: "86b8c7d7-f53d-471f-9ab3-6430996bd5cc",
    title: "bachata",
  },
  {
    id: "4e231388-4fe5-4d31-a9a3-a409bcd21af3",
    title: "salsa on 2",
  },
];

// ==========================================
// VERIFY DATABASE IDENTITY
// ==========================================

async function verifyDatabase(tx) {
  const [connection] = await tx.$queryRaw`
    SELECT
      current_database() AS database_name,
      current_user AS database_user,
      host(inet_server_addr()) AS server_address,
      inet_server_port() AS server_port
  `;

  const validDatabase = connection.database_name === EXPECTED_DATABASE;

  const validUser = connection.database_user === EXPECTED_USER;

  const validAddress = ["127.0.0.1", "::1"].includes(connection.server_address);

  const validPort = Number(connection.server_port) === 5432;

  if (!validDatabase || !validUser || !validAddress || !validPort) {
    throw new Error("Database safety verification failed. No changes allowed.");
  }

  console.log("[PASS] Local test database verified.");
}

// ==========================================
// MAIN SCRIPT
// ==========================================

async function main() {
  console.log("\n======================================");

  console.log("FREEDOM DANCE STUDIO");

  console.log("DEACTIVATE TEST CLASSES");

  console.log("======================================");

  console.log("ENVIRONMENT: LOCAL TEST");

  console.log("MODE:", APPLY ? "APPLY CHANGES" : "PREVIEW ONLY");

  const result = await prisma.$transaction(
    async (tx) => {
      // Verify the actual database before accessing records.
      await verifyDatabase(tx);

      // ==========================================
      // FIND EXPECTED TEST CLASSES
      // ==========================================

      const classes = await tx.weeklyClass.findMany({
        where: {
          id: {
            in: TEST_CLASSES.map((item) => item.id),
          },
        },

        include: {
          instructor: {
            select: {
              firstName: true,
              lastName: true,
            },
          },

          bookings: {
            select: {
              id: true,
              status: true,
              classDate: true,
              paidAt: true,
              orderItemId: true,
            },
          },
        },
      });

      // ==========================================
      // VALIDATE CLASS IDENTITIES
      // ==========================================

      if (classes.length !== TEST_CLASSES.length) {
        throw new Error(
          "Some test classes could not be found. No changes made.",
        );
      }

      for (const expected of TEST_CLASSES) {
        const existing = classes.find((item) => item.id === expected.id);

        if (!existing || existing.title !== expected.title) {
          throw new Error(
            `Class identity changed: ${expected.title}. Manual review required.`,
          );
        }
      }

      // ==========================================
      // DISPLAY CLASSES
      // ==========================================

      console.log("\nTEST CLASSES\n");

      console.table(
        classes.map((item) => ({
          title: item.title,

          instructor:
            `${item.instructor.firstName} ` + `${item.instructor.lastName}`,

          bookings: item.bookings.length,

          active: item.isActive,

          action: item.isActive ? "DEACTIVATE" : "ALREADY INACTIVE",
        })),
      );

      // ==========================================
      // INSPECT ASSOCIATED BOOKINGS
      // ==========================================

      console.log("\nASSOCIATED BOOKINGS\n");

      const bookings = classes.flatMap((item) =>
        item.bookings.map((booking) => ({
          class: item.title,

          bookingId: booking.id,

          date: booking.classDate.toISOString().slice(0, 10),

          status: booking.status,

          paid: Boolean(booking.paidAt),

          linkedToOrder: Boolean(booking.orderItemId),
        })),
      );

      console.table(bookings);

      // Protect existing paid bookings.
      if (bookings.some((booking) => booking.paid)) {
        throw new Error("Paid bookings found. Manual review required.");
      }

      // Protect bookings connected to the checkout system.
      if (bookings.some((booking) => booking.linkedToOrder)) {
        throw new Error(
          "Bookings linked to checkout orders found. Manual review required.",
        );
      }

      // Protect active reservations.
      if (
        bookings.some((booking) =>
          ["PENDING", "CONFIRMED"].includes(booking.status),
        )
      ) {
        throw new Error("Active bookings found. Manual review required.");
      }

      // ==========================================
      // PREVIEW MODE
      // ==========================================

      if (!APPLY) {
        return {
          deactivated: 0,

          eligibleForDeactivation: classes.filter((item) => item.isActive)
            .length,

          bookingsPreserved: bookings.length,
        };
      }

      // ==========================================
      // DEACTIVATE TEST CLASSES
      // ==========================================

      const updated = await tx.weeklyClass.updateMany({
        where: {
          id: {
            in: TEST_CLASSES.map((item) => item.id),
          },

          isActive: true,
        },

        data: {
          isActive: false,
        },
      });

      return {
        deactivated: updated.count,

        bookingsPreserved: bookings.length,
      };
    },

    {
      isolationLevel: "Serializable",
      maxWait: 10000,
      timeout: 20000,
    },
  );

  // ==========================================
  // DISPLAY RESULTS
  // ==========================================

  console.log("\nSUMMARY\n");

  console.table([result]);

  if (!APPLY) {
    console.log("\nPreview completed. No database changes made.");
  } else {
    console.log("\nLocal test classes successfully deactivated.");
  }
}

// ==========================================
// EXECUTION AND CLEANUP
// ==========================================

main()
  .catch((error) => {
    console.error("\nERROR:", error.message);

    process.exitCode = 1;
  })

  .finally(async () => {
    await prisma.$disconnect();

    console.log("[Database] Connection closed.");
  });
