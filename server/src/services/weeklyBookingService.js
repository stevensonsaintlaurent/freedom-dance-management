import { getDailyAvailability } from "./availabilityService.js";
import { localToUtc, overlaps, addDays } from "../utils/rentalDateTime.js";

const DAY_NAMES = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

export const ensureSessionAvailable = async (tx, weeklyClassId, classDate) => {
  // ----------------------------------------------------
  // 1. Verify class exists and remains active
  // ----------------------------------------------------

  const weeklyClass = await tx.weeklyClass.findUnique({
    where: {
      id: weeklyClassId,
    },

    select: {
      id: true,
      isActive: true,
      roomId: true,
      dayOfWeek: true,
      startTimeMinutes: true,
      durationMinutes: true,
    },
  });

  if (!weeklyClass || !weeklyClass.isActive) {
    throw new Error("CLASS_NOT_AVAILABLE");
  }

  const date = classDate.toISOString().slice(0, 10);

  // ----------------------------------------------------
  // 2. Verify recurring class day
  // ----------------------------------------------------

  const day = DAY_NAMES[classDate.getUTCDay()];

  if (weeklyClass.dayOfWeek !== day) {
    throw new Error("INVALID_CLASS_DAY");
  }

  // ----------------------------------------------------
  // 3. Studio-wide cancellation protection
  // ----------------------------------------------------

  const studio = await tx.studioCancellation.findUnique({
    where: {
      classDate,
    },

    select: {
      isActive: true,
    },
  });

  if (studio?.isActive) {
    throw new Error("STUDIO_CANCELLED");
  }

  // ----------------------------------------------------
  // 4. Individual class cancellation protection
  // ----------------------------------------------------

  const individual = await tx.classCancellation.findUnique({
    where: {
      weeklyClassId_classDate: {
        weeklyClassId,
        classDate,
      },
    },

    select: {
      isActive: true,
    },
  });

  if (individual?.isActive) {
    throw new Error("CLASS_CANCELLED");
  }

  // ----------------------------------------------------
  // 5. Validate class schedule
  // ----------------------------------------------------

  if (
    !Number.isInteger(weeklyClass.startTimeMinutes) ||
    weeklyClass.startTimeMinutes < 0 ||
    weeklyClass.startTimeMinutes >= 1440 ||
    !Number.isInteger(weeklyClass.durationMinutes) ||
    weeklyClass.durationMinutes <= 0 ||
    weeklyClass.durationMinutes > 1440
  ) {
    throw new Error("INVALID_CLASS_SCHEDULE");
  }

  const startsAt = localToUtc(date, weeklyClass.startTimeMinutes);

  const endsAt = new Date(
    startsAt.getTime() + weeklyClass.durationMinutes * 60 * 1000,
  );

  // ----------------------------------------------------
  // 6. Load centralized availability calendar
  // ----------------------------------------------------

  const calendar = await getDailyAvailability(date, tx);

  const selectedRooms = weeklyClass.roomId
    ? calendar.rooms.filter((room) => room.id === weeklyClass.roomId)
    : calendar.rooms;

  // Inactive rooms are excluded from the calendar.

  if (selectedRooms.length === 0) {
    throw new Error("ROOM_NOT_AVAILABLE");
  }

  // ----------------------------------------------------
  // 7. Prevent scheduling conflicts
  // ----------------------------------------------------

  const occurrenceId = `${weeklyClass.id}:${date}`;

  const selectedRoomIds = new Set(selectedRooms.map((room) => room.id));

  const validateConflicts = (dailyCalendar) => {
    for (const room of dailyCalendar.rooms) {
      if (!selectedRoomIds.has(room.id)) {
        continue;
      }

      for (const event of room.events) {
        // Exclude only the exact recurring class
        // occurrence that is being booked.

        const isCurrentOccurrence =
          event.type === "WEEKLY_CLASS" && event.id === occurrenceId;

        if (isCurrentOccurrence) {
          continue;
        }

        const hasConflict = overlaps(
          startsAt,
          endsAt,
          event.startsAt,
          event.endsAt,
        );

        if (!hasConflict) {
          continue;
        }

        // Special event conflict.

        if (event.type === "EVENT_SESSION") {
          throw new Error("EVENT_CONFLICT");
        }

        // Other studio activity conflict.

        throw new Error("ROOM_SCHEDULE_CONFLICT");
      }
    }
  };

  validateConflicts(calendar);

  // ----------------------------------------------------
  // 8. Overnight class protection
  // ----------------------------------------------------

  if (endsAt.getTime() > calendar.endsAt.getTime()) {
    const nextDate = addDays(date, 1);

    const nextCalendar = await getDailyAvailability(nextDate, tx);

    validateConflicts(nextCalendar);
  }
};
