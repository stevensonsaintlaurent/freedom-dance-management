import environment from "../config/env.js";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";

// ==========================================
// TEST ENVIRONMENT PROTECTION
// ==========================================

if (!environment.isTest || process.env.NODE_ENV !== "test") {
  throw new Error(
    "Synthetic data creation is allowed only in local test mode.",
  );
}

const { default: prisma, verifyTestDatabase } =
  await import("../lib/prisma.js");

// ==========================================
// SYNTHETIC DATA CONFIGURATION
// ==========================================

const TEST_PASSWORD = "FreedomLocalTest2026!";

const TEST_MARKER = "FDS_LOCAL_TEST_FIXTURE";

const users = [
  {
    firstName: "Test",
    lastName: "Admin",
    email: "admin@example.invalid",
    role: "ADMIN",
  },
  {
    firstName: "Test",
    lastName: "Manager",
    email: "manager@example.invalid",
    role: "MANAGER",
  },
  {
    firstName: "Test",
    lastName: "Instructor",
    email: "instructor@example.invalid",
    role: "INSTRUCTOR",
  },
  {
    firstName: "Test",
    lastName: "Dancer One",
    email: "dancer1@example.invalid",
    role: "MEMBER",
  },
  {
    firstName: "Test",
    lastName: "Dancer Two",
    email: "dancer2@example.invalid",
    role: "MEMBER",
  },
];

const rooms = [
  {
    name: "TEST - Room A",
    capacity: 20,
    areaSquareFeet: 800,
  },
  {
    name: "TEST - Room B",
    capacity: 30,
    areaSquareFeet: 1200,
  },
];

const days = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

const classes = [
  {
    id: "f0000000-0000-4000-8000-000000000001",
    title: "TEST - Beginner Salsa",
    level: "BEGINNER",
    dayOfWeek: "MONDAY",
    startTimeMinutes: 18 * 60,
    durationMinutes: 60,
    capacity: 20,
    priceCents: 1500,
    roomName: "TEST - Room A",
  },
  {
    id: "f0000000-0000-4000-8000-000000000002",
    title: "TEST - Beginner Bachata",
    level: "BEGINNER",
    dayOfWeek: "MONDAY",
    startTimeMinutes: 19 * 60,
    durationMinutes: 60,
    capacity: 20,
    priceCents: 1500,
    roomName: "TEST - Room A",
  },
  {
    id: "f0000000-0000-4000-8000-000000000003",
    title: "TEST - Intermediate Bachata",
    level: "INTERMEDIATE",
    dayOfWeek: "WEDNESDAY",
    startTimeMinutes: 19 * 60,
    durationMinutes: 60,
    capacity: 30,
    priceCents: 2000,
    roomName: "TEST - Room B",
  },
  {
    id: "f0000000-0000-4000-8000-000000000004",
    title: "TEST - Beginner Kizomba",
    level: "BEGINNER",
    dayOfWeek: "SATURDAY",
    startTimeMinutes: 16 * 60,
    durationMinutes: 60,
    capacity: 20,
    priceCents: 0,
    roomName: "TEST - Room A",
  },
  {
    id: "f0000000-0000-4000-8000-000000000005",
    title: "TEST - Open Level Konpa",
    level: "OPEN_LEVEL",
    dayOfWeek: "SATURDAY",
    startTimeMinutes: 17 * 60,
    durationMinutes: 60,
    capacity: 30,
    priceCents: 1500,
    roomName: "TEST - Room B",
  },
];

// ==========================================
// RUNTIME SAFETY VERIFICATION
// ==========================================

async function verifySafety() {
  await verifyTestDatabase();

  const flags = [
    "emailEnabled",
    "smsEnabled",
    "aiEnabled",
    "stripeEnabled",
    "paymentsEnabled",
    "notificationWorkerEnabled",
  ];

  for (const flag of flags) {
    assert.equal(environment[flag], false, `Unsafe external service: ${flag}`);
  }

  const envFlags = [
    "EMAIL_ENABLED",
    "SMS_ENABLED",
    "AI_ENABLED",
    "STRIPE_ENABLED",
    "PAYMENTS_ENABLED",
    "NOTIFICATION_WORKER_ENABLED",
  ];

  for (const flag of envFlags) {
    assert.equal(process.env[flag], "false");
  }

  console.log("[PASS] Local database verified.");
  console.log("[PASS] External services disabled.");
}

// ==========================================
// TEST 16 - SYNTHETIC USERS
// ==========================================

async function createUsers() {
  console.log("\nTEST 16 - SYNTHETIC USERS");

  const results = await prisma.$transaction(
    async (tx) => {
      const created = [];

      for (const user of users) {
        const existing = await tx.user.findUnique({
          where: { email: user.email },
        });

        if (existing) {
          assert.equal(existing.firstName, user.firstName);
          assert.equal(existing.lastName, user.lastName);
          assert.equal(existing.role, user.role);
          assert.equal(existing.isActive, true);

          assert.equal(
            await bcrypt.compare(TEST_PASSWORD, existing.passwordHash),
            true,
            "Existing test account password mismatch.",
          );

          created.push({
            email: existing.email,
            role: existing.role,
            action: "REUSED",
          });

          continue;
        }

        const passwordHash = await bcrypt.hash(TEST_PASSWORD, 12);

        const record = await tx.user.create({
          data: {
            ...user,
            passwordHash,
            isActive: true,
          },
          select: {
            email: true,
            role: true,
          },
        });

        created.push({
          ...record,
          action: "CREATED",
        });
      }

      assert.equal(created.length, 5);

      return created;
    },
    { timeout: 30000 },
  );

  console.table(results);

  console.log("[PASS] Five synthetic users verified.");
}

// ==========================================
// TEST 17 - ROOMS AND OPERATING HOURS
// ==========================================

async function createRooms() {
  console.log("\nTEST 17 - ROOMS AND OPERATING HOURS");

  const results = await prisma.$transaction(async (tx) => {
    const created = [];

    for (const room of rooms) {
      let record = await tx.studioRoom.findUnique({
        where: { name: room.name },
      });

      if (record) {
        assert.equal(record.description, TEST_MARKER);
        assert.equal(record.capacity, room.capacity);
        assert.equal(record.isActive, true);
      } else {
        record = await tx.studioRoom.create({
          data: {
            ...room,
            description: TEST_MARKER,
            isActive: true,
          },
        });
      }

      for (const dayOfWeek of days) {
        const existing = await tx.roomOperatingHours.findMany({
          where: {
            roomId: record.id,
            dayOfWeek,
          },
        });

        if (existing.length > 0) {
          assert.equal(existing.length, 1);
          assert.equal(existing[0].opensAtMinutes, 540);
          assert.equal(existing[0].closesAtMinutes, 1320);
          continue;
        }

        await tx.roomOperatingHours.create({
          data: {
            roomId: record.id,
            dayOfWeek,
            opensAtMinutes: 9 * 60,
            closesAtMinutes: 22 * 60,
          },
        });
      }

      const hoursCount = await tx.roomOperatingHours.count({
        where: { roomId: record.id },
      });

      assert.equal(hoursCount, 7);

      created.push({
        room: record.name,
        capacity: record.capacity,
        operatingHours: hoursCount,
      });
    }

    assert.equal(created.length, 2);

    return created;
  });

  console.table(results);

  console.log("[PASS] Two synthetic rooms verified.");
  console.log("[PASS] Fourteen operating-hour records verified.");
}

// ==========================================
// TEST 18 - SYNTHETIC WEEKLY CLASSES
// ==========================================

async function createWeeklyClasses() {
  console.log("\nTEST 18 - SYNTHETIC WEEKLY CLASSES");

  const results = await prisma.$transaction(async (tx) => {
    const instructor = await tx.user.findUnique({
      where: {
        email: "instructor@example.invalid",
      },
    });

    assert.ok(instructor);
    assert.equal(instructor.role, "INSTRUCTOR");
    assert.equal(instructor.isActive, true);

    const created = [];

    for (const fixture of classes) {
      const { roomName, ...classData } = fixture;

      const room = await tx.studioRoom.findUnique({
        where: { name: roomName },
      });

      assert.ok(room);
      assert.equal(room.description, TEST_MARKER);
      assert.equal(room.isActive, true);
      assert.ok(room.capacity >= classData.capacity);

      const operatingHours = await tx.roomOperatingHours.findMany({
        where: {
          roomId: room.id,
          dayOfWeek: classData.dayOfWeek,
        },
      });

      const endTime = classData.startTimeMinutes + classData.durationMinutes;

      assert.ok(
        operatingHours.some(
          (hours) =>
            classData.startTimeMinutes >= hours.opensAtMinutes &&
            endTime <= hours.closesAtMinutes,
        ),
        "Class is outside room operating hours.",
      );

      const existing = await tx.weeklyClass.findUnique({
        where: { id: classData.id },
      });

      if (existing) {
        assert.equal(existing.description, TEST_MARKER);

        for (const [key, value] of Object.entries(classData)) {
          assert.equal(existing[key], value);
        }

        assert.equal(existing.roomId, room.id);
        assert.equal(existing.instructorId, instructor.id);
        assert.equal(existing.isActive, true);
      }

      // Check recurring room and instructor conflicts.
      const scheduled = await tx.weeklyClass.findMany({
        where: {
          id: { not: classData.id },
          dayOfWeek: classData.dayOfWeek,
          isActive: true,
          OR: [{ roomId: room.id }, { instructorId: instructor.id }],
        },
      });

      const conflict = scheduled.some(
        (item) =>
          item.startTimeMinutes < endTime &&
          item.startTimeMinutes + item.durationMinutes >
            classData.startTimeMinutes,
      );

      assert.equal(conflict, false, "Schedule conflict.");

      const record =
        existing ||
        (await tx.weeklyClass.create({
          data: {
            ...classData,
            description: TEST_MARKER,
            instructorId: instructor.id,
            roomId: room.id,
            isActive: true,
          },
        }));

      created.push({
        title: record.title,
        day: record.dayOfWeek,
        startMinutes: record.startTimeMinutes,
        price: `$${(record.priceCents / 100).toFixed(2)}`,
        room: room.name,
        action: existing ? "REUSED" : "CREATED",
      });
    }

    assert.equal(created.length, 5);

    return created;
  });

  console.table(results);

  console.log("[PASS] Five synthetic weekly classes verified.");
}

// ==========================================
// MAIN EXECUTION
// ==========================================

async function main() {
  console.log("==========================================");
  console.log("FREEDOM SYNTHETIC TEST DATA");
  console.log("==========================================");

  await verifySafety();

  await createUsers();
  await createRooms();
  await createWeeklyClasses();

  console.log("\n==========================================");
  console.log("ALL THREE SYNTHETIC DATA TESTS PASSED");
  console.log("==========================================");
}

try {
  await main();
} catch (error) {
  console.error("[FAIL]", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
  console.log("[Database] Connection closed.");
}
