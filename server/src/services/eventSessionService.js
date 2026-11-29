import prisma from "../lib/prisma.js";

import {
  TIME_ZONE,
  apiError,
  parseDate,
  parseTime,
  localToUtc,
  overlaps,
} from "../utils/rentalDateTime.js";

import { getDailyAvailability } from "./availabilityService.js";

// ==========================================
// CONFIGURATION
// ==========================================

const SESSION_TYPES = [
  "WORKSHOP",
  "MASTERCLASS",
  "SOCIAL",
  "PERFORMANCE",
  "REHEARSAL",
  "OTHER",
];

const EDITABLE_EVENT_STATUSES = ["DRAFT", "PUBLISHED"];

const ALLOWED_FIELDS = new Set([
  "title",
  "description",
  "type",
  "instructorName",
  "level",
  "sessionDate",
  "startTime",
  "endTime",
  "roomId",
  "location",
  "capacity",
  "sortOrder",
  "isActive",
  "allowOutsideOperatingHours",
  "expectedUpdatedAt",
]);

const sessionInclude = {
  room: {
    select: {
      id: true,
      name: true,
      capacity: true,
    },
  },

  tickets: {
    include: {
      ticketType: {
        select: {
          id: true,
          name: true,
          priceCents: true,
          isActive: true,
        },
      },
    },
  },
};

// ==========================================
// VALIDATION HELPERS
// ==========================================

const validateId = (value, label = "ID") => {
  if (
    typeof value !== "string" ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(
      value,
    )
  ) {
    throw apiError(`Invalid ${label}.`);
  }

  return value.toLowerCase();
};

const requiredText = (value, label, max = 200) => {
  if (typeof value !== "string" || !value.trim()) {
    throw apiError(`${label} is required.`);
  }

  const text = value.trim();

  if (text.length > max) {
    throw apiError(`${label} cannot exceed ${max} characters.`);
  }

  return text;
};

const optionalText = (value, label, max = 500) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw apiError(`${label} must be text.`);
  }

  const text = value.trim();

  if (text.length > max) {
    throw apiError(`${label} cannot exceed ${max} characters.`);
  }

  return text || null;
};

const parseCapacity = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (!Number.isInteger(value) || value < 1 || value > 100000) {
    throw apiError("Capacity must be a whole number between 1 and 100000.");
  }

  return value;
};

const parseBoolean = (value, label, fallback) => {
  if (value === undefined) return fallback;

  if (typeof value !== "boolean") {
    throw apiError(`${label} must be true or false.`);
  }

  return value;
};

const parseSortOrder = (value) => {
  if (value === undefined) return 0;

  if (!Number.isInteger(value) || value < 0 || value > 10000) {
    throw apiError("Invalid session display order.");
  }

  return value;
};

const validateInput = (input) => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw apiError("Invalid session information.");
  }

  for (const field of Object.keys(input)) {
    if (!ALLOWED_FIELDS.has(field)) {
      throw apiError(`Field "${field}" is not supported.`);
    }
  }
};

const parseExpectedUpdatedAt = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    throw apiError("The event version is required.");
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw apiError("Invalid event version.");
  }

  return date;
};

// ==========================================
// DATE AND TIME FORMATTING
// ==========================================

const formatTime = (date) =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);

const formatInputTime = (date) => {
  if (!date) return "";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
};

const formatDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  const parts = [];

  if (hours > 0) {
    parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  }

  if (remaining > 0) {
    parts.push(`${remaining} ${remaining === 1 ? "minute" : "minutes"}`);
  }

  return parts.join(" ");
};

// ==========================================
// BUILD SESSION DATA
// ==========================================

const buildSessionData = (input, existing = null) => {
  const get = (field, fallback = null) =>
    Object.prototype.hasOwnProperty.call(input, field)
      ? input[field]
      : (existing?.[field] ?? fallback);

  const title = requiredText(get("title"), "Session title");

  const type = requiredText(
    get("type", "WORKSHOP"),
    "Session type",
    50,
  ).toUpperCase();

  if (!SESSION_TYPES.includes(type)) {
    throw apiError("Invalid session type.");
  }

  const dateString = Object.prototype.hasOwnProperty.call(input, "sessionDate")
    ? input.sessionDate
    : existing?.sessionDate?.toISOString().slice(0, 10);

  const sessionDate = parseDate(dateString);

  const startTime =
    input.startTime !== undefined
      ? input.startTime
      : formatInputTime(existing?.startsAt);

  const endTime =
    input.endTime !== undefined
      ? input.endTime
      : formatInputTime(existing?.endsAt);

  const startMinutes = parseTime(startTime);
  const endMinutes = parseTime(endTime);

  // Initial implementation supports same-day sessions.
  if (endMinutes <= startMinutes) {
    throw apiError("End time must be after start time on the same day.");
  }

  const startsAt = localToUtc(dateString, startMinutes);
  const endsAt = localToUtc(dateString, endMinutes);

  const durationMinutes = (endsAt.getTime() - startsAt.getTime()) / 60000;

  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
    throw apiError("Invalid session duration.");
  }

  const rawRoomId = get("roomId");

  const roomId =
    rawRoomId === null || rawRoomId === ""
      ? null
      : validateId(rawRoomId, "room ID");

  return {
    title,

    description: optionalText(get("description"), "Description", 10000),

    type,

    instructorName: optionalText(get("instructorName"), "Instructor name", 200),

    level: optionalText(get("level"), "Level", 100),

    sessionDate,
    startsAt,
    endsAt,

    timeLabel: `${formatTime(startsAt)} – ${formatTime(endsAt)}`,

    durationLabel: formatDuration(durationMinutes),

    roomId,

    location: optionalText(get("location"), "Location", 250),

    capacity: parseCapacity(get("capacity")),

    sortOrder: parseSortOrder(get("sortOrder", 0)),

    isActive: parseBoolean(get("isActive", true), "Active status", true),
  };
};

// ==========================================
// LOAD PARENT EVENT
// ==========================================

const loadEvent = async (db, eventId) => {
  const event = await db.event.findUnique({
    where: {
      id: eventId,
    },

    select: {
      id: true,
      title: true,
      status: true,
      startDate: true,
      endDate: true,
      startsAt: true,
      endsAt: true,
      timezone: true,
      capacity: true,
      location: true,
      registrationEnabled: true,
      updatedAt: true,

      ticketTypes: {
        select: {
          id: true,
          name: true,
          includesAllSessions: true,
          isActive: true,
        },
      },

      _count: {
        select: {
          bookings: true,
        },
      },
    },
  });

  if (!event) {
    throw apiError("Event not found.", 404);
  }

  return event;
};

// ==========================================
// PROTECT EXISTING EVENT AND RESERVATIONS
// ==========================================

const validateEventMutation = (event, expectedUpdatedAt) => {
  if (!EDITABLE_EVENT_STATUSES.includes(event.status)) {
    throw apiError(`Events with ${event.status} status cannot be edited.`, 409);
  }

  if (event.updatedAt.getTime() !== expectedUpdatedAt.getTime()) {
    throw apiError(
      "This event was modified by another request. Reload before continuing.",
      409,
    );
  }

  if (event.registrationEnabled) {
    throw apiError("Close event registration before modifying sessions.", 409);
  }

  if (event._count.bookings > 0) {
    throw apiError(
      "Session changes require a reservation update workflow because this event already has bookings.",
      409,
    );
  }

  if (event.timezone !== TIME_ZONE) {
    throw apiError("This event uses an unsupported scheduling timezone.", 409);
  }
};

// ==========================================
// VALIDATE SESSION AGAINST EVENT
// ==========================================

const validateSessionDates = (event, data) => {
  if (data.sessionDate < event.startDate || data.sessionDate > event.endDate) {
    throw apiError("The session must be within the event date range.", 409);
  }

  if (event.startsAt && data.startsAt < event.startsAt) {
    throw apiError("The session cannot start before the parent event.", 409);
  }

  if (event.endsAt && data.endsAt > event.endsAt) {
    throw apiError("The session cannot end after the parent event.", 409);
  }

  if (data.isActive && data.startsAt <= new Date()) {
    throw apiError("Active sessions must start in the future.", 409);
  }

  if (
    event.capacity !== null &&
    data.capacity !== null &&
    data.capacity > event.capacity
  ) {
    throw apiError("Session capacity cannot exceed event capacity.");
  }
};

// ==========================================
// PROTECT FULL PASS INCLUSIONS
// ==========================================

const validateTicketInclusions = (event, data, existing = null) => {
  const addsActiveSession = data.isActive && (!existing || !existing.isActive);

  if (!addsActiveSession) return;

  const automaticTickets = event.ticketTypes.filter(
    (ticket) => ticket.isActive && ticket.includesAllSessions,
  );

  if (automaticTickets.length > 0) {
    throw apiError(
      "This event has tickets that automatically include all sessions. Configure explicit ticket inclusions before adding or reactivating sessions.",
      409,
    );
  }
};

// ==========================================
// PREVENT DUPLICATE SESSIONS
// ==========================================

const validateDuplicateSession = async (
  db,
  eventId,
  data,
  excludeSessionId = null,
) => {
  const duplicate = await db.eventSession.findFirst({
    where: {
      eventId,

      title: {
        equals: data.title,
        mode: "insensitive",
      },

      sessionDate: data.sessionDate,
      startsAt: data.startsAt,
      endsAt: data.endsAt,
      roomId: data.roomId,

      ...(excludeSessionId
        ? {
            id: {
              not: excludeSessionId,
            },
          }
        : {}),
    },

    select: {
      id: true,
    },
  });

  if (duplicate) {
    throw apiError(
      "An identical session already exists. Edit or reactivate the existing session instead.",
      409,
    );
  }
};

// ==========================================
// OPERATING HOURS
// ==========================================

const isWithinOperatingHours = (operatingHours, startMinutes, endMinutes) => {
  if (!operatingHours.configured) {
    return false;
  }

  let coveredUntil = startMinutes;

  for (const window of operatingHours.windows) {
    if (window.opensAtMinutes > coveredUntil) {
      break;
    }

    coveredUntil = Math.max(coveredUntil, window.closesAtMinutes);

    if (coveredUntil >= endMinutes) {
      return true;
    }
  }

  return false;
};

// ==========================================
// VALIDATE ROOM AND AVAILABILITY
// ==========================================

const validateRoomAvailability = async (
  db,
  data,
  { excludeSessionId = null, allowOutsideOperatingHours = false } = {},
) => {
  if (!data.roomId) return;

  const room = await db.studioRoom.findUnique({
    where: {
      id: data.roomId,
    },

    select: {
      id: true,
      name: true,
      capacity: true,
      isActive: true,
    },
  });

  if (!room || (data.isActive && !room.isActive)) {
    throw apiError("The selected studio room is unavailable.", 409);
  }

  if (
    room.capacity !== null &&
    data.capacity !== null &&
    data.capacity > room.capacity
  ) {
    throw apiError(
      `Session capacity cannot exceed the room capacity of ${room.capacity}.`,
    );
  }

  if (!data.isActive) return;

  const date = data.sessionDate.toISOString().slice(0, 10);

  const calendar = await getDailyAvailability(date, db);

  const roomSchedule = calendar.rooms.find((item) => item.id === data.roomId);

  if (!roomSchedule) {
    throw apiError("The selected room is unavailable.", 409);
  }

  const conflicts = roomSchedule.events.filter((item) => {
    if (item.type === "EVENT_SESSION" && item.id === excludeSessionId) {
      return false;
    }

    return overlaps(data.startsAt, data.endsAt, item.startsAt, item.endsAt);
  });

  if (conflicts.length > 0) {
    const conflict = conflicts[0];

    throw apiError(
      `Scheduling conflict in ${room.name}: ${conflict.title}, ${formatTime(conflict.startsAt)} – ${formatTime(conflict.endsAt)}.`,
      409,
    );
  }

  const startMinutes = parseTime(formatInputTime(data.startsAt));

  const endMinutes = parseTime(formatInputTime(data.endsAt));

  const withinHours = isWithinOperatingHours(
    roomSchedule.operatingHours,
    startMinutes,
    endMinutes,
  );

  if (!withinHours && !allowOutsideOperatingHours) {
    throw apiError(
      "This session is outside configured operating hours. Management confirmation is required.",
      409,
    );
  }
};

// ==========================================
// UPDATE PARENT EVENT VERSION
// ==========================================

const advanceEventVersion = async (db, event) => {
  const updatedAt = new Date(
    Math.max(Date.now(), event.updatedAt.getTime() + 1),
  );

  const result = await db.event.updateMany({
    where: {
      id: event.id,
      updatedAt: event.updatedAt,
      registrationEnabled: false,

      status: {
        in: EDITABLE_EVENT_STATUSES,
      },
    },

    data: {
      updatedAt,
    },
  });

  if (result.count !== 1) {
    throw apiError(
      "The event changed during this operation. Reload and try again.",
      409,
    );
  }

  return updatedAt;
};

// ==========================================
// TRANSACTION HELPER
// ==========================================

const runTransaction = async (callback) => {
  try {
    return await prisma.$transaction(callback, {
      isolationLevel: "Serializable",
      maxWait: 5000,
      timeout: 15000,
    });
  } catch (error) {
    if (error.code === "P2034" || error.code === "P2002") {
      throw apiError(
        "A concurrent or duplicate operation was detected. Reload the event before trying again.",
        409,
      );
    }

    throw error;
  }
};

// ==========================================
// GET EVENT SESSIONS
// ==========================================

export const getEventSessionsService = async (eventId) => {
  const id = validateId(eventId, "event ID");

  return runTransaction(async (tx) => {
    const event = await loadEvent(tx, id);

    const sessions = await tx.eventSession.findMany({
      where: {
        eventId: id,
      },

      include: sessionInclude,

      orderBy: [
        { sessionDate: "asc" },
        { sortOrder: "asc" },
        { startsAt: "asc" },
      ],
    });

    return {
      event,
      sessions,

      summary: {
        total: sessions.length,

        active: sessions.filter((session) => session.isActive).length,

        inactive: sessions.filter((session) => !session.isActive).length,
      },
    };
  });
};

// ==========================================
// CREATE EVENT SESSION
// ==========================================

export const createEventSessionService = async (eventId, input, userId) => {
  if (!userId) {
    throw apiError("Authentication required.", 401);
  }

  const id = validateId(eventId, "event ID");

  validateInput(input);

  const expectedUpdatedAt = parseExpectedUpdatedAt(input.expectedUpdatedAt);

  const allowOutsideOperatingHours = parseBoolean(
    input.allowOutsideOperatingHours,
    "Operating hours confirmation",
    false,
  );

  const data = buildSessionData(input);

  return runTransaction(async (tx) => {
    const event = await loadEvent(tx, id);

    validateEventMutation(event, expectedUpdatedAt);

    validateSessionDates(event, data);

    validateTicketInclusions(event, data);

    await validateDuplicateSession(tx, id, data);

    await validateRoomAvailability(tx, data, {
      allowOutsideOperatingHours,
    });

    const eventUpdatedAt = await advanceEventVersion(tx, event);

    const session = await tx.eventSession.create({
      data: {
        ...data,
        eventId: id,
      },

      include: sessionInclude,
    });

    return {
      session,
      eventUpdatedAt,
    };
  });
};

// ==========================================
// UPDATE EVENT SESSION
// ==========================================

export const updateEventSessionService = async (
  eventId,
  sessionId,
  input,
  userId,
) => {
  if (!userId) {
    throw apiError("Authentication required.", 401);
  }

  const id = validateId(eventId, "event ID");

  const targetSessionId = validateId(sessionId, "session ID");

  validateInput(input);

  const expectedUpdatedAt = parseExpectedUpdatedAt(input.expectedUpdatedAt);

  const allowOutsideOperatingHours = parseBoolean(
    input.allowOutsideOperatingHours,
    "Operating hours confirmation",
    false,
  );

  return runTransaction(async (tx) => {
    const event = await loadEvent(tx, id);

    validateEventMutation(event, expectedUpdatedAt);

    const existingSession = await tx.eventSession.findFirst({
      where: {
        id: targetSessionId,
        eventId: id,
      },

      include: sessionInclude,
    });

    if (!existingSession) {
      throw apiError("Event session not found.", 404);
    }

    const data = buildSessionData(input, existingSession);

    validateSessionDates(event, data);

    validateTicketInclusions(event, data, existingSession);

    // Protect sessions attached to explicit
    // active ticket types.
    if (existingSession.isActive && !data.isActive) {
      const activeTicketLinks = existingSession.tickets.some(
        (item) => item.ticketType.isActive,
      );

      const automaticTickets = event.ticketTypes.some(
        (ticket) => ticket.isActive && ticket.includesAllSessions,
      );

      if (activeTicketLinks || automaticTickets) {
        throw apiError(
          "Remove this session from active ticket inclusions before deactivating it.",
          409,
        );
      }
    }

    await validateDuplicateSession(tx, id, data, targetSessionId);

    await validateRoomAvailability(tx, data, {
      excludeSessionId: targetSessionId,
      allowOutsideOperatingHours,
    });

    const changedData = Object.fromEntries(
      Object.entries(data).filter(([field, value]) => {
        const previous = existingSession[field];

        if (previous instanceof Date && value instanceof Date) {
          return previous.getTime() !== value.getTime();
        }

        return previous !== value;
      }),
    );

    if (Object.keys(changedData).length === 0) {
      return {
        session: existingSession,
        eventUpdatedAt: event.updatedAt,
      };
    }

    const eventUpdatedAt = await advanceEventVersion(tx, event);

    const session = await tx.eventSession.update({
      where: {
        id: targetSessionId,
      },

      data: changedData,

      include: sessionInclude,
    });

    return {
      session,
      eventUpdatedAt,
    };
  });
};
