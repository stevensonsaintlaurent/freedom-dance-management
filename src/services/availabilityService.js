import prisma from "../lib/prisma.js";

import {
  TIME_ZONE,
  apiError,
  parseDate,
  addDays,
  getDayOfWeek,
  getTodayInVegas,
  parseTime,
  localToUtc,
  getDayRange,
  overlaps,
} from "../utils/rentalDateTime.js";

// ======================================================
// CONFIGURATION
// ======================================================

const BLOCKING_RENTAL_STATUSES = ["PENDING", "APPROVED", "CONFIRMED"];

const BLOCKING_PRIVATE_LESSON_STATUSES = [
  "APPROVED",
  "CONFIRMED",
  "IN_PROGRESS",
  "REQUIRES_REVIEW",
];

const BLOCKING_EVENT_STATUSES = ["DRAFT", "PUBLISHED"];

// ======================================================
// OPERATING HOURS
// ======================================================

const getOperatingHours = (room, date) => {
  const dayOfWeek = getDayOfWeek(date);

  const configured = room.operatingHours.length > 0;

  const windows = room.operatingHours
    .filter((item) => item.dayOfWeek === dayOfWeek)
    .map((item) => {
      if (
        item.opensAtMinutes < 0 ||
        item.closesAtMinutes > 1440 ||
        item.opensAtMinutes >= item.closesAtMinutes
      ) {
        throw apiError("Invalid room operating hours configuration.", 422);
      }

      return {
        opensAtMinutes: item.opensAtMinutes,
        closesAtMinutes: item.closesAtMinutes,
      };
    })
    .sort((a, b) => a.opensAtMinutes - b.opensAtMinutes);

  return {
    configured,
    windows,
  };
};

const isWithinOperatingHours = (operatingHours, startMinutes, endMinutes) => {
  if (!operatingHours.configured) {
    return null;
  }

  let coveredUntil = startMinutes;

  for (const window of operatingHours.windows) {
    if (window.opensAtMinutes > coveredUntil) {
      break;
    }

    if (window.closesAtMinutes > coveredUntil) {
      coveredUntil = window.closesAtMinutes;
    }

    if (coveredUntil >= endMinutes) {
      return true;
    }
  }

  return false;
};

// ======================================================
// EVENT FORMAT
// ======================================================

const createEvent = ({
  id,
  type,
  title,
  roomIds,
  startsAt,
  endsAt,
  status = null,
  unassigned = false,
}) => ({
  id,
  type,
  title,
  roomIds,
  startsAt,
  endsAt,
  status,
  unassigned,
});

// ======================================================
// DAILY AVAILABILITY
// ======================================================

export const getDailyAvailability = async (date, db = prisma) => {
  parseDate(date);

  const previousDate = addDays(date, -1);

  const dayOfWeek = getDayOfWeek(date);

  const previousDayOfWeek = getDayOfWeek(previousDate);

  const { startsAt, endsAt } = getDayRange(date);

  const now = new Date();

  // IMPORTANT:
  // Destructuring order must match query order.

  const [
    rooms,
    eventSessions,
    weeklyClasses,
    danceClasses,
    rentals,
    roomBlocks,
    privateLessons,
    studioCancellations,
    classCancellations,
  ] = await Promise.all([
    // ==================================================
    // ACTIVE STUDIO ROOMS
    // ==================================================

    db.studioRoom.findMany({
      where: {
        isActive: true,
      },

      select: {
        id: true,
        name: true,
        capacity: true,
        areaSquareFeet: true,
        operatingHours: true,
      },

      orderBy: {
        name: "asc",
      },
    }),

    // ==================================================
    // SPECIAL EVENT SESSIONS
    // ==================================================

    db.eventSession.findMany({
      where: {
        isActive: true,

        roomId: {
          not: null,
        },

        startsAt: {
          lt: endsAt,
        },

        endsAt: {
          gt: startsAt,
        },

        event: {
          status: {
            in: BLOCKING_EVENT_STATUSES,
          },
        },
      },

      select: {
        id: true,
        title: true,
        roomId: true,
        startsAt: true,
        endsAt: true,

        event: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
    }),

    // ==================================================
    // RECURRING WEEKLY CLASSES
    // Include previous day for overnight classes.
    // ==================================================

    db.weeklyClass.findMany({
      where: {
        isActive: true,

        dayOfWeek: {
          in: [dayOfWeek, previousDayOfWeek],
        },
      },

      select: {
        id: true,
        title: true,
        roomId: true,
        dayOfWeek: true,
        startTimeMinutes: true,
        durationMinutes: true,
      },
    }),

    // ==================================================
    // INDIVIDUALLY SCHEDULED DANCE CLASSES
    // ==================================================

    db.danceClass.findMany({
      where: {
        isActive: true,

        startsAt: {
          lt: endsAt,
        },

        endsAt: {
          gt: startsAt,
        },
      },

      select: {
        id: true,
        title: true,
        roomId: true,
        startsAt: true,
        endsAt: true,
      },
    }),

    // ==================================================
    // STUDIO RENTALS
    // ==================================================

    db.studioRental.findMany({
      where: {
        status: {
          in: BLOCKING_RENTAL_STATUSES,
        },

        startsAt: {
          lt: endsAt,
        },

        endsAt: {
          gt: startsAt,
        },
      },

      select: {
        id: true,
        reference: true,
        status: true,
        startsAt: true,
        endsAt: true,

        category: {
          select: {
            name: true,
          },
        },

        rooms: {
          select: {
            roomId: true,
          },
        },
      },
    }),

    // ==================================================
    // MAINTENANCE AND ROOM BLOCKS
    // ==================================================

    db.roomBlock.findMany({
      where: {
        isActive: true,

        startsAt: {
          lt: endsAt,
        },

        endsAt: {
          gt: startsAt,
        },
      },

      select: {
        id: true,
        roomId: true,
        reason: true,
        startsAt: true,
        endsAt: true,
      },
    }),

    // ==================================================
    // PRIVATE LESSON RESERVATIONS
    //
    // Include earlier lessons whose cleanup buffer
    // may extend into the requested day.
    // ==================================================

    db.privateLessonReservation.findMany({
      where: {
        startsAt: {
          lt: endsAt,
        },

        OR: [
          {
            status: {
              in: BLOCKING_PRIVATE_LESSON_STATUSES,
            },
          },

          {
            status: {
              in: ["PENDING", "PENDING_APPROVAL"],
            },

            OR: [
              {
                holdExpiresAt: null,
              },

              {
                holdExpiresAt: {
                  gt: now,
                },
              },
            ],
          },
        ],
      },

      select: {
        id: true,
        roomId: true,
        startsAt: true,
        endsAt: true,
        bufferMinutes: true,
        status: true,
      },
    }),

    // ==================================================
    // STUDIO-WIDE CLASS CANCELLATIONS
    // ==================================================

    db.studioCancellation.findMany({
      where: {
        isActive: true,

        classDate: {
          in: [parseDate(date), parseDate(previousDate)],
        },
      },

      select: {
        classDate: true,
      },
    }),

    // ==================================================
    // INDIVIDUAL CLASS CANCELLATIONS
    // ==================================================

    db.classCancellation.findMany({
      where: {
        isActive: true,

        classDate: {
          in: [parseDate(date), parseDate(previousDate)],
        },
      },

      select: {
        weeklyClassId: true,
        classDate: true,
      },
    }),
  ]);

  // ====================================================
  // PREPARE ROOM IDS AND CANCELLATION LOOKUPS
  // ====================================================

  const allRoomIds = rooms.map((room) => room.id);

  const cancelledStudioDates = new Set(
    studioCancellations.map((item) =>
      item.classDate.toISOString().slice(0, 10),
    ),
  );

  const cancelledClassDates = new Set(
    classCancellations.map(
      (item) =>
        `${item.weeklyClassId}:` + item.classDate.toISOString().slice(0, 10),
    ),
  );

  const events = [];

  // ====================================================
  // RECURRING WEEKLY CLASSES
  // ====================================================

  for (const weeklyClass of weeklyClasses) {
    const occurrenceDate =
      weeklyClass.dayOfWeek === dayOfWeek ? date : previousDate;

    // Skip cancelled class occurrences.

    if (
      cancelledStudioDates.has(occurrenceDate) ||
      cancelledClassDates.has(`${weeklyClass.id}:${occurrenceDate}`)
    ) {
      continue;
    }

    // Validate recurring class schedule.

    if (
      weeklyClass.startTimeMinutes < 0 ||
      weeklyClass.startTimeMinutes >= 1440 ||
      weeklyClass.durationMinutes <= 0 ||
      weeklyClass.durationMinutes > 1440
    ) {
      throw apiError("A weekly class has an invalid schedule.", 422);
    }

    const classStart = localToUtc(occurrenceDate, weeklyClass.startTimeMinutes);

    const classEnd = new Date(
      classStart.getTime() + weeklyClass.durationMinutes * 60 * 1000,
    );

    if (!overlaps(classStart, classEnd, startsAt, endsAt)) {
      continue;
    }

    const unassigned = !weeklyClass.roomId;

    events.push(
      createEvent({
        id: `${weeklyClass.id}:${occurrenceDate}`,

        type: "WEEKLY_CLASS",

        title: weeklyClass.title,

        roomIds: unassigned ? allRoomIds : [weeklyClass.roomId],

        startsAt: classStart,

        endsAt: classEnd,

        unassigned,
      }),
    );
  }

  // ====================================================
  // INDIVIDUAL DANCE CLASSES
  // ====================================================

  for (const danceClass of danceClasses) {
    const unassigned = !danceClass.roomId;

    events.push(
      createEvent({
        id: danceClass.id,

        type: "DANCE_CLASS",

        title: danceClass.title,

        roomIds: unassigned ? allRoomIds : [danceClass.roomId],

        startsAt: danceClass.startsAt,

        endsAt: danceClass.endsAt,

        unassigned,
      }),
    );
  }

  // ====================================================
  // STUDIO RENTALS
  // ====================================================

  for (const rental of rentals) {
    const assignedRoomIds = rental.rooms.map((room) => room.roomId);

    const unassigned = assignedRoomIds.length === 0;

    events.push(
      createEvent({
        id: rental.id,

        type: "RENTAL",

        title: rental.category?.name || "Studio Rental",

        roomIds: unassigned ? allRoomIds : assignedRoomIds,

        startsAt: rental.startsAt,

        endsAt: rental.endsAt,

        status: rental.status,

        unassigned,
      }),
    );
  }

  // ====================================================
  // ROOM BLOCKS
  // ====================================================

  for (const block of roomBlocks) {
    events.push(
      createEvent({
        id: block.id,

        type: "ROOM_BLOCK",

        title: block.reason || "Unavailable",

        roomIds: [block.roomId],

        startsAt: block.startsAt,

        endsAt: block.endsAt,
      }),
    );
  }

  // ====================================================
  // SPECIAL EVENT SESSIONS
  // ====================================================

  for (const session of eventSessions) {
    events.push(
      createEvent({
        id: session.id,

        type: "EVENT_SESSION",

        title: `${session.event.title} — ${session.title}`,

        roomIds: [session.roomId],

        startsAt: session.startsAt,

        endsAt: session.endsAt,

        status: session.event.status,

        unassigned: false,
      }),
    );
  }

  // ====================================================
  // PRIVATE LESSON RESERVATIONS
  // ====================================================

  for (const lesson of privateLessons) {
    // Validate the cleanup buffer.

    if (
      !Number.isSafeInteger(lesson.bufferMinutes) ||
      lesson.bufferMinutes < 0
    ) {
      throw apiError("Invalid private lesson buffer configuration.", 422);
    }

    // Extend the occupied period by the cleanup buffer.

    const bufferedEnd = new Date(
      lesson.endsAt.getTime() + lesson.bufferMinutes * 60 * 1000,
    );

    // Skip lessons outside the requested day.

    if (!overlaps(lesson.startsAt, bufferedEnd, startsAt, endsAt)) {
      continue;
    }

    events.push(
      createEvent({
        id: lesson.id,

        type: "PRIVATE_LESSON",

        title: "Private Lesson",

        roomIds: [lesson.roomId],

        startsAt: lesson.startsAt,

        endsAt: bufferedEnd,

        status: lesson.status,

        unassigned: false,
      }),
    );
  }

  // ====================================================
  // SORT ALL SCHEDULED EVENTS
  // ====================================================

  events.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());

  // ====================================================
  // ORGANIZE EVENTS BY ROOM
  // ====================================================

  const roomSchedules = rooms.map((room) => ({
    id: room.id,

    name: room.name,

    capacity: room.capacity,

    areaSquareFeet: room.areaSquareFeet,

    operatingHours: getOperatingHours(room, date),

    events: events.filter((event) => event.roomIds.includes(room.id)),
  }));

  // ====================================================
  // RETURN DAILY AVAILABILITY
  // ====================================================

  return {
    date,

    dayOfWeek,

    timeZone: TIME_ZONE,

    startsAt,

    endsAt,

    rooms: roomSchedules,

    summary: {
      totalRooms: rooms.length,

      weeklyClasses: events.filter((event) => event.type === "WEEKLY_CLASS")
        .length,

      danceClasses: events.filter((event) => event.type === "DANCE_CLASS")
        .length,

      rentals: events.filter((event) => event.type === "RENTAL").length,

      roomBlocks: events.filter((event) => event.type === "ROOM_BLOCK").length,

      eventSessions: events.filter((event) => event.type === "EVENT_SESSION")
        .length,

      privateLessons: events.filter((event) => event.type === "PRIVATE_LESSON")
        .length,

      unassignedEvents: events.filter((event) => event.unassigned).length,
    },
  };
};

// ======================================================
// PUBLIC DAILY AVAILABILITY
// ======================================================

export const getPublicDailyAvailability = async (date) => {
  const calendar = await getDailyAvailability(date);

  return {
    date: calendar.date,

    dayOfWeek: calendar.dayOfWeek,

    timeZone: calendar.timeZone,

    rooms: calendar.rooms.map((room) => ({
      id: room.id,

      name: room.name,

      operatingHours: room.operatingHours,

      // Do not expose private event information,
      // customer information or reservation IDs.

      busyPeriods: room.events.map((event) => ({
        startsAt: event.startsAt,

        endsAt: event.endsAt,
      })),
    })),
  };
};

// ======================================================
// CHECK A SPECIFIC RENTAL PERIOD
// ======================================================

export const checkAvailability = async (
  { date, startTime, durationMinutes, roomIds, entireStudio = false },
  db = prisma,
) => {
  // ====================================================
  // VALIDATE DATE
  // ====================================================

  parseDate(date);

  if (date < getTodayInVegas()) {
    throw apiError("Cannot check availability for a past date.");
  }

  // ====================================================
  // VALIDATE START TIME AND DURATION
  // ====================================================

  const startMinutes = parseTime(startTime);

  const duration = Number(durationMinutes);

  if (!Number.isSafeInteger(duration) || duration < 1 || duration > 1440) {
    throw apiError("Invalid rental duration.");
  }

  const endMinutes = startMinutes + duration;

  if (endMinutes > 1440) {
    throw apiError("Overnight rentals require management approval.");
  }

  const startsAt = localToUtc(date, startMinutes);

  const endsAt = localToUtc(date, endMinutes);

  if (startsAt <= new Date()) {
    throw apiError("Rental start time must be in the future.");
  }

  // ====================================================
  // LOAD CENTRAL AVAILABILITY CALENDAR
  // ====================================================

  const calendar = await getDailyAvailability(date, db);

  // ====================================================
  // SELECT REQUESTED ROOMS
  // ====================================================

  const selectedRoomIds = entireStudio
    ? calendar.rooms.map((room) => room.id)
    : [...new Set(roomIds || [])];

  if (entireStudio && selectedRoomIds.length !== 2) {
    throw apiError("Both studio rooms must be active.", 409);
  }

  if (!selectedRoomIds.length) {
    throw apiError("Select at least one room.");
  }

  const selectedRooms = selectedRoomIds.map((roomId) => {
    const room = calendar.rooms.find((item) => item.id === roomId);

    if (!room) {
      throw apiError("One or more selected rooms are unavailable.", 404);
    }

    return room;
  });

  // ====================================================
  // CHECK ROOM CONFLICTS AND OPERATING HOURS
  // ====================================================

  const roomResults = selectedRooms.map((room) => {
    const conflicts = room.events.filter((event) =>
      overlaps(startsAt, endsAt, event.startsAt, event.endsAt),
    );

    const withinOperatingHours = isWithinOperatingHours(
      room.operatingHours,
      startMinutes,
      endMinutes,
    );

    const hasConflict = conflicts.length > 0;

    let status = "AVAILABLE";

    if (hasConflict || withinOperatingHours === false) {
      status = "UNAVAILABLE";
    } else if (withinOperatingHours === null) {
      status = "REQUIRES_REVIEW";
    }

    return {
      roomId: room.id,

      roomName: room.name,

      status,

      available: status === "AVAILABLE",

      hasConflict,

      withinOperatingHours,

      conflicts: conflicts.map((event) => ({
        startsAt: event.startsAt,

        endsAt: event.endsAt,
      })),
    };
  });

  // ====================================================
  // DETERMINE OVERALL AVAILABILITY
  // ====================================================

  const unavailable = roomResults.some((room) => room.status === "UNAVAILABLE");

  const requiresReview = roomResults.some(
    (room) => room.status === "REQUIRES_REVIEW",
  );

  const status = unavailable
    ? "UNAVAILABLE"
    : requiresReview
      ? "REQUIRES_REVIEW"
      : "AVAILABLE";

  // ====================================================
  // RETURN AVAILABILITY RESULT
  // ====================================================

  return {
    date,

    timeZone: TIME_ZONE,

    startsAt,

    endsAt,

    durationMinutes: duration,

    entireStudio,

    status,

    available: status === "AVAILABLE",

    rooms: roomResults,

    message:
      status === "AVAILABLE"
        ? "No scheduling conflicts found."
        : status === "REQUIRES_REVIEW"
          ? "Operating hours require management confirmation."
          : "One or more selected rooms are unavailable.",
  };
};
