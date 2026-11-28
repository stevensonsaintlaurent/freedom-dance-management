import { createHash } from "node:crypto";
import prisma from "../lib/prisma.js";

const EVENT_TYPES = [
  "WEEKEND_INTENSIVE",
  "DANCE_WORKSHOP",
  "SOCIAL",
  "MASTERCLASS",
  "LIVE_CONCERT",
  "FESTIVAL",
  "SPECIAL_EVENT",
  "OTHER",
];

const TIMEZONE = "America/Los_Angeles";

// ==========================================
// VALIDATION HELPERS
// ==========================================

const validationError = (message, statusCode = 400) => {
  const error = new Error(message);

  error.statusCode = statusCode;
  error.status = statusCode;

  return error;
};

const requiredText = (value, field, maxLength = 200) => {
  if (typeof value !== "string" || !value.trim()) {
    throw validationError(`${field} is required`);
  }

  const text = value.trim();

  if (text.length > maxLength) {
    throw validationError(`${field} cannot exceed ${maxLength} characters`);
  }

  return text;
};

const optionalText = (value, field, maxLength = 500) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw validationError(`${field} must be text`);
  }

  const text = value.trim();

  if (text.length > maxLength) {
    throw validationError(`${field} cannot exceed ${maxLength} characters`);
  }

  return text || null;
};

const parseDate = (value, field) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw validationError(`${field} must use YYYY-MM-DD format`);
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw validationError(`${field} is invalid`);
  }

  return date;
};

const parseBoolean = (value, field, fallback = false) => {
  if (value === undefined) return fallback;

  if (typeof value !== "boolean") {
    throw validationError(`${field} must be true or false`);
  }

  return value;
};

const parseCapacity = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (!Number.isInteger(value) || value < 1 || value > 100000) {
    throw validationError(
      "Capacity must be a whole number between 1 and 100000",
    );
  }

  return value;
};

// ==========================================
// SLUG GENERATION
// ==========================================

const generateSlug = (title) => {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
};

// ==========================================
// IMAGE VALIDATION
// ==========================================

const validateImageUrl = (value) => {
  const imageUrl = optionalText(value, "Image URL", 2000);

  if (!imageUrl) return null;

  // Allow local event flyers.
  if (/^\/events\/[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png|avif)$/i.test(imageUrl)) {
    return imageUrl;
  }

  // Allow externally hosted HTTPS images.
  try {
    const url = new URL(imageUrl);

    if (url.protocol === "https:" && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // Invalid URL.
  }

  throw validationError(
    "Image must be a valid HTTPS URL or a local /events/ image path",
  );
};

// ==========================================
// IDEMPOTENCY PROTECTION
// ==========================================

const validateIdempotencyKey = (value) => {
  if (
    typeof value !== "string" ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(
      value,
    )
  ) {
    throw validationError("A valid Idempotency-Key header is required", 400);
  }

  return value.toLowerCase();
};

const generateRequestHash = (data) => {
  return createHash("sha256").update(JSON.stringify(data)).digest("hex");
};

const findExistingRequest = async (key, hash, userId) => {
  const event = await prisma.event.findUnique({
    where: {
      idempotencyKey: key,
    },
    include: {
      sessions: true,
      ticketTypes: true,
    },
  });

  if (!event) return null;

  if (event.createdById !== userId || event.requestHash !== hash) {
    throw validationError("This request key has already been used", 409);
  }

  return event;
};

// ==========================================
// CREATE EVENT
// ==========================================

export const createEventService = async (input, userId, requestKey) => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw validationError("Invalid event information");
  }

  if (!userId) {
    throw validationError("Authentication required", 401);
  }

  const title = requiredText(input.title, "Event title", 200);

  const type = requiredText(input.type, "Event type", 50).toUpperCase();

  if (!EVENT_TYPES.includes(type)) {
    throw validationError("Invalid event type");
  }

  const startDate = parseDate(input.startDate, "Start date");

  const endDate = parseDate(input.endDate || input.startDate, "End date");

  if (endDate < startDate) {
    throw validationError("End date cannot be before start date");
  }

  const imageFit = input.imageFit ?? "contain";

  if (!["contain", "cover"].includes(imageFit)) {
    throw validationError("Image fit must be contain or cover");
  }

  const eventData = {
    title,

    subtitle: optionalText(input.subtitle, "Subtitle", 250),

    description: optionalText(input.description, "Description", 10000),

    category: optionalText(input.category, "Category", 150),

    type,

    instructorName: optionalText(
      input.instructorName,
      "Instructor or artist name",
      200,
    ),

    level: optionalText(input.level, "Level", 100),

    startDate,
    endDate,

    timezone: TIMEZONE,

    timeLabel: optionalText(input.timeLabel, "Event time", 200),

    durationLabel: optionalText(input.durationLabel, "Duration", 100),

    location: optionalText(input.location, "Location", 250),

    address: optionalText(input.address, "Address", 500),

    imageUrl: validateImageUrl(input.imageUrl),

    imageFit,

    highlight: optionalText(input.highlight, "Highlight", 200),

    announcement: optionalText(input.announcement, "Announcement", 1000),

    buttonLabel:
      optionalText(input.buttonLabel, "Button label", 80) || "Register Now",

    capacity: parseCapacity(input.capacity),

    featured: parseBoolean(input.featured, "Featured"),

    showInHero: parseBoolean(input.showInHero, "Show in hero"),

    // New events are always saved as drafts.
    status: "DRAFT",

    // Registration must be enabled separately.
    registrationEnabled: false,

    createdById: userId,
  };

  // ==========================================
  // DUPLICATE REQUEST PROTECTION
  // ==========================================

  const idempotencyKey = validateIdempotencyKey(requestKey);

  const requestHash = generateRequestHash(eventData);

  const existingEvent = await findExistingRequest(
    idempotencyKey,
    requestHash,
    userId,
  );

  if (existingEvent) {
    return {
      event: existingEvent,
      replayed: true,
    };
  }

  // ==========================================
  // UNIQUE SLUG GENERATION
  // ==========================================

  const baseSlug = generateSlug(title) || "event";

  const reservedSlugs = new Set(["manage", "create", "new"]);

  const safeSlug = reservedSlugs.has(baseSlug) ? `${baseSlug}-event` : baseSlug;

  // ==========================================
  // CREATE EVENT
  // ==========================================

  for (let attempt = 0; attempt < 10; attempt++) {
    const slug =
      attempt === 0
        ? safeSlug
        : `${safeSlug}-${idempotencyKey.slice(0, 8)}-${attempt}`;

    try {
      const event = await prisma.event.create({
        data: {
          ...eventData,
          slug,
          idempotencyKey,
          requestHash,
        },

        include: {
          sessions: true,
          ticketTypes: true,
        },
      });

      return {
        event,
        replayed: false,
      };
    } catch (error) {
      if (error.code !== "P2002") {
        throw error;
      }

      // Another request may have created the event
      // while this request was processing.

      const existingEvent = await findExistingRequest(
        idempotencyKey,
        requestHash,
        userId,
      );

      if (existingEvent) {
        return {
          event: existingEvent,
          replayed: true,
        };
      }
    }
  }

  throw validationError("Unable to generate a unique event URL", 409);
};

// ==========================================
// EVENT EDITING CONFIGURATION
// ==========================================

const EDITABLE_EVENT_FIELDS = new Set([
  "title",
  "subtitle",
  "description",
  "category",
  "type",
  "instructorName",
  "level",
  "startDate",
  "endDate",
  "timeLabel",
  "durationLabel",
  "location",
  "address",
  "imageUrl",
  "imageFit",
  "highlight",
  "announcement",
  "buttonLabel",
  "capacity",
  "featured",
  "showInHero",
]);

const EDITABLE_EVENT_STATUSES = ["DRAFT", "PUBLISHED"];

const managerEventInclude = {
  sessions: {
    orderBy: [{ sessionDate: "asc" }, { sortOrder: "asc" }],
    include: {
      room: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  },

  ticketTypes: {
    orderBy: [{ sortOrder: "asc" }, { priceCents: "asc" }],
    include: {
      sessions: true,
    },
  },

  createdBy: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
    },
  },

  _count: {
    select: {
      sessions: true,
      ticketTypes: true,
      bookings: true,
    },
  },
};

// ==========================================
// VALIDATE EVENT ID
// ==========================================

const validateEventId = (value) => {
  if (
    typeof value !== "string" ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(
      value,
    )
  ) {
    throw validationError("Invalid event ID");
  }

  return value.toLowerCase();
};

// ==========================================
// REMOVE INTERNAL REQUEST INFORMATION
// ==========================================

const sanitizeManagerEvent = (event) => {
  const { idempotencyKey, requestHash, ...safeEvent } = event;

  return safeEvent;
};

// ==========================================
// GET INDIVIDUAL EVENT FOR MANAGEMENT
// ==========================================

export const getManagerEventByIdService = async (eventId) => {
  const id = validateEventId(eventId);

  const event = await prisma.event.findUnique({
    where: {
      id,
    },

    include: managerEventInclude,
  });

  if (!event) {
    throw validationError("Event not found", 404);
  }

  return sanitizeManagerEvent(event);
};

// ==========================================
// VALIDATE UPDATE VERSION
// ==========================================

const parseExpectedUpdatedAt = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    throw validationError(
      "The event version is required. Reload the event before editing.",
    );
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw validationError("Invalid event version");
  }

  return date;
};

// ==========================================
// BUILD VALIDATED UPDATE DATA
// ==========================================

const buildEventUpdateData = (input) => {
  const data = {};

  const has = (field) => Object.prototype.hasOwnProperty.call(input, field);

  // ========================================
  // REQUIRED TEXT
  // ========================================

  if (has("title")) {
    data.title = requiredText(input.title, "Event title", 200);
  }

  // ========================================
  // EVENT TYPE
  // ========================================

  if (has("type")) {
    const type = requiredText(input.type, "Event type", 50).toUpperCase();

    if (!EVENT_TYPES.includes(type)) {
      throw validationError("Invalid event type");
    }

    data.type = type;
  }

  // ========================================
  // OPTIONAL TEXT FIELDS
  // ========================================

  const textFields = [
    ["subtitle", "Subtitle", 250],
    ["description", "Description", 10000],
    ["category", "Category", 150],
    ["instructorName", "Instructor or artist name", 200],
    ["level", "Level", 100],
    ["timeLabel", "Event time", 200],
    ["durationLabel", "Duration", 100],
    ["location", "Location", 250],
    ["address", "Address", 500],
    ["highlight", "Highlight", 200],
    ["announcement", "Announcement", 1000],
  ];

  for (const [field, label, maxLength] of textFields) {
    if (has(field)) {
      data[field] = optionalText(input[field], label, maxLength);
    }
  }

  // ========================================
  // DATES
  // ========================================

  if (has("startDate")) {
    data.startDate = parseDate(input.startDate, "Start date");
  }

  if (has("endDate")) {
    data.endDate = parseDate(input.endDate, "End date");
  }

  // ========================================
  // IMAGE
  // ========================================

  if (has("imageUrl")) {
    data.imageUrl = validateImageUrl(input.imageUrl);
  }

  if (has("imageFit")) {
    if (!["contain", "cover"].includes(input.imageFit)) {
      throw validationError("Image fit must be contain or cover");
    }

    data.imageFit = input.imageFit;
  }

  // ========================================
  // REGISTRATION BUTTON
  // ========================================

  if (has("buttonLabel")) {
    data.buttonLabel =
      optionalText(input.buttonLabel, "Button label", 80) || "Register Now";
  }

  // ========================================
  // CAPACITY
  // ========================================

  if (has("capacity")) {
    data.capacity = parseCapacity(input.capacity);
  }

  // ========================================
  // WEBSITE VISIBILITY
  // ========================================

  if (has("featured")) {
    data.featured = parseBoolean(input.featured, "Featured");
  }

  if (has("showInHero")) {
    data.showInHero = parseBoolean(input.showInHero, "Show in hero");
  }

  return data;
};

// ==========================================
// CHECK WHETHER A FIELD HAS CHANGED
// ==========================================

const hasEventFieldChanged = (event, data, field) => {
  if (!Object.prototype.hasOwnProperty.call(data, field)) {
    return false;
  }

  const previousValue = event[field];
  const nextValue = data[field];

  if (previousValue instanceof Date && nextValue instanceof Date) {
    return previousValue.getTime() !== nextValue.getTime();
  }

  return previousValue !== nextValue;
};

// ==========================================
// VALIDATE EXISTING EVENT RELATIONSHIPS
// ==========================================

const validateEventUpdate = (event, data) => {
  const startDate = data.startDate ?? event.startDate;
  const endDate = data.endDate ?? event.endDate;

  if (endDate < startDate) {
    throw validationError("End date cannot be before start date");
  }

  const datesChanged =
    hasEventFieldChanged(event, data, "startDate") ||
    hasEventFieldChanged(event, data, "endDate");

  // Existing exact timestamps require a dedicated
  // scheduling workflow before changing event dates.

  if (datesChanged && (event.startsAt || event.endsAt)) {
    throw validationError(
      "This event has an existing timed schedule. Update its schedule before changing the event dates.",
      409,
    );
  }

  // Keep all existing workshop sessions inside
  // the event's selected date range.

  for (const session of event.sessions) {
    if (session.sessionDate < startDate || session.sessionDate > endDate) {
      throw validationError(
        `The workshop "${session.title}" falls outside the selected event dates`,
        409,
      );
    }
  }

  // Do not change the event type when sessions,
  // tickets or reservations are already attached.

  if (
    hasEventFieldChanged(event, data, "type") &&
    (event._count.sessions > 0 ||
      event._count.ticketTypes > 0 ||
      event._count.bookings > 0)
  ) {
    throw validationError(
      "Event type cannot be changed while sessions, tickets or reservations exist",
      409,
    );
  }

  // Prevent changes that could affect existing
  // customer reservations.

  if (event._count.bookings > 0) {
    const protectedFields = [
      "startDate",
      "endDate",
      "timeLabel",
      "durationLabel",
      "location",
      "address",
      "capacity",
      "instructorName",
      "level",
    ];

    const changedField = protectedFields.find((field) =>
      hasEventFieldChanged(event, data, field),
    );

    if (changedField) {
      throw validationError(
        `Cannot change ${changedField} while event reservations exist. A dedicated reservation update workflow is required.`,
        409,
      );
    }
  }

  // Registration must be closed before modifying
  // operational event information.

  if (event.registrationEnabled) {
    const operationalFields = [
      "type",
      "startDate",
      "endDate",
      "timeLabel",
      "durationLabel",
      "location",
      "address",
      "capacity",
      "instructorName",
      "level",
    ];

    const changedField = operationalFields.find((field) =>
      hasEventFieldChanged(event, data, field),
    );

    if (changedField) {
      throw validationError(
        "Close event registration before changing operational event information",
        409,
      );
    }
  }
};

// ==========================================
// UPDATE EXISTING EVENT
// ==========================================

export const updateEventService = async (eventId, input, userId) => {
  if (!userId) {
    throw validationError("Authentication required", 401);
  }

  const id = validateEventId(eventId);

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw validationError("Invalid event information");
  }

  // Reject unsupported fields instead of silently
  // accepting protected database properties.

  for (const field of Object.keys(input)) {
    if (field !== "expectedUpdatedAt" && !EDITABLE_EVENT_FIELDS.has(field)) {
      throw validationError(`Field "${field}" cannot be updated`);
    }
  }

  const expectedUpdatedAt = parseExpectedUpdatedAt(input.expectedUpdatedAt);

  const data = buildEventUpdateData(input);

  if (Object.keys(data).length === 0) {
    throw validationError("No editable event information was provided");
  }

  try {
    return await prisma.$transaction(
      async (tx) => {
        // ====================================
        // LOAD EXISTING EVENT
        // ====================================

        const existingEvent = await tx.event.findUnique({
          where: {
            id,
          },

          include: managerEventInclude,
        });

        if (!existingEvent) {
          throw validationError("Event not found", 404);
        }

        // ====================================
        // CHECK EVENT STATUS
        // ====================================

        if (!EDITABLE_EVENT_STATUSES.includes(existingEvent.status)) {
          throw validationError(
            `Events with ${existingEvent.status} status cannot be edited`,
            409,
          );
        }

        // ====================================
        // CONCURRENT EDIT PROTECTION
        // ====================================

        if (existingEvent.updatedAt.getTime() !== expectedUpdatedAt.getTime()) {
          throw validationError(
            "This event was modified by another request. Reload the event before saving your changes.",
            409,
          );
        }

        // ====================================
        // REMOVE UNCHANGED FIELDS
        // ====================================

        const changedData = Object.fromEntries(
          Object.entries(data).filter(([field]) =>
            hasEventFieldChanged(existingEvent, data, field),
          ),
        );

        if (Object.keys(changedData).length === 0) {
          return sanitizeManagerEvent(existingEvent);
        }

        // ====================================
        // VALIDATE EVENT RELATIONSHIPS
        // ====================================

        validateEventUpdate(existingEvent, changedData);

        // ====================================
        // UPDATE EXISTING RECORD ONLY
        // ====================================

        const result = await tx.event.updateMany({
          where: {
            id,

            updatedAt: expectedUpdatedAt,

            status: {
              in: EDITABLE_EVENT_STATUSES,
            },
          },

          data: {
            ...changedData,

            // Ensure the version advances even
            // for updates in the same millisecond.
            updatedAt: new Date(
              Math.max(Date.now(), expectedUpdatedAt.getTime() + 1),
            ),
          },
        });

        if (result.count !== 1) {
          throw validationError(
            "The event changed while you were editing. Reload the event and try again.",
            409,
          );
        }

        // ====================================
        // RETURN UPDATED EVENT
        // ====================================

        const updatedEvent = await tx.event.findUnique({
          where: {
            id,
          },

          include: managerEventInclude,
        });

        return sanitizeManagerEvent(updatedEvent);
      },

      {
        isolationLevel: "Serializable",
        maxWait: 5000,
        timeout: 10000,
      },
    );
  } catch (error) {
    if (error.code === "P2034") {
      throw validationError(
        "A concurrent event update was detected. Reload the event before trying again.",
        409,
      );
    }

    throw error;
  }
};
