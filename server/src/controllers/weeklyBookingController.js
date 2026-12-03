import { randomBytes } from "node:crypto";

import prisma from "../lib/prisma.js";

import {
  createBookingNotifications,
  cancelBookingReminders,
} from "../services/notificationService.js";

import { getDailyAvailability } from "../services/availabilityService.js";

import { localToUtc, overlaps, addDays } from "../utils/rentalDateTime.js";

// ======================================================
// CONFIGURATION
// ======================================================

const TIME_ZONE = "America/Los_Angeles";

const DAY_NAMES = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

const ACTIVE_STATUSES = ["PENDING", "CONFIRMED"];

// ======================================================
// BOOKING REFERENCE
// ======================================================

const createReference = () => {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");

  const code = randomBytes(5).toString("hex").toUpperCase();

  return `FDS-${date}-${code}`;
};

// ======================================================
// DATE UTILITIES
// ======================================================

const getTodayInVegas = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type) => parts.find((part) => part.type === type)?.value;

  return `${get("year")}-${get("month")}-${get("day")}`;
};

const parseClassDate = (value) => {
  if (typeof value !== "string") return null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  if (date.toISOString().slice(0, 10) !== value) {
    return null;
  }

  return date;
};

// ======================================================
// INPUT VALIDATION
// ======================================================

const cleanString = (value) => (typeof value === "string" ? value.trim() : "");

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// ======================================================
// CENTRAL WEEKLY CLASS AVAILABILITY PROTECTION
// ======================================================

const ensureSessionAvailable = async (tx, weeklyClassId, classDate) => {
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

// ======================================================
// BOOKING RELATIONSHIPS
// ======================================================

const bookingInclude = {
  weeklyClass: {
    select: {
      id: true,
      title: true,
      dayOfWeek: true,
      startTimeMinutes: true,
      durationMinutes: true,
      level: true,

      instructor: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
  },
};

// ======================================================
// CREATE WEEKLY BOOKING
// POST /api/weekly-bookings
// Public booking — no login required
// ======================================================

export const createWeeklyBooking = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      selectedClasses,
      marketingConsent = false,
      notes,
    } = req.body ?? {};

    // --------------------------------------------------
    // Normalize customer information
    // --------------------------------------------------

    const guestFirstName = cleanString(firstName);
    const guestLastName = cleanString(lastName);
    const guestEmail = cleanString(email).toLowerCase();
    const guestPhone = cleanString(phone);

    // --------------------------------------------------
    // Validate required fields
    // --------------------------------------------------

    if (!guestFirstName || !guestLastName || !guestEmail || !guestPhone) {
      return res.status(400).json({
        message: "First name, last name, email, and phone are required.",
      });
    }

    if (
      guestFirstName.length > 100 ||
      guestLastName.length > 100 ||
      guestEmail.length > 254 ||
      guestPhone.length > 30
    ) {
      return res.status(400).json({
        message: "One or more contact fields are too long.",
      });
    }

    if (!isValidEmail(guestEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    // --------------------------------------------------
    // Validate selected classes
    // --------------------------------------------------

    if (
      !Array.isArray(selectedClasses) ||
      selectedClasses.length === 0 ||
      selectedClasses.length > 10
    ) {
      return res.status(400).json({
        message: "Please select between 1 and 10 classes.",
      });
    }

    // --------------------------------------------------
    // Validate consent and notes
    // --------------------------------------------------

    if (typeof marketingConsent !== "boolean") {
      return res.status(400).json({
        message: "Invalid marketing consent value.",
      });
    }

    if (notes !== undefined && typeof notes !== "string") {
      return res.status(400).json({
        message: "Notes must be text.",
      });
    }

    if (notes && notes.length > 1000) {
      return res.status(400).json({
        message: "Notes must be 1000 characters or fewer.",
      });
    }

    // --------------------------------------------------
    // Validate class dates and duplicate selections
    // --------------------------------------------------

    const today = getTodayInVegas();

    const selections = [];

    const uniqueSelections = new Set();

    for (const item of selectedClasses) {
      const weeklyClassId = cleanString(item?.weeklyClassId);

      const classDate = cleanString(item?.classDate);

      const parsedDate = parseClassDate(classDate);

      if (!weeklyClassId || !parsedDate) {
        return res.status(400).json({
          message: "Each class requires a valid class ID and date.",
        });
      }

      if (classDate < today) {
        return res.status(400).json({
          message: "You cannot book a class in the past.",
        });
      }

      const key = `${weeklyClassId}:${classDate}`;

      if (uniqueSelections.has(key)) {
        return res.status(400).json({
          message: "The same class and date cannot be selected twice.",
        });
      }

      uniqueSelections.add(key);

      selections.push({
        weeklyClassId,
        classDate,
        parsedDate,
      });
    }

    // --------------------------------------------------
    // Generate shared booking reference
    // --------------------------------------------------

    const reference = createReference();

    // --------------------------------------------------
    // Create bookings inside a protected transaction
    // --------------------------------------------------

    const bookings = await prisma.$transaction(
      async (tx) => {
        const createdBookings = [];

        for (const selection of selections) {
          // --------------------------------------------
          // Load current class information
          // --------------------------------------------

          const weeklyClass = await tx.weeklyClass.findUnique({
            where: {
              id: selection.weeklyClassId,
            },
          });

          if (!weeklyClass || !weeklyClass.isActive) {
            throw new Error("CLASS_NOT_AVAILABLE");
          }

          const day = DAY_NAMES[selection.parsedDate.getUTCDay()];

          if (weeklyClass.dayOfWeek !== day) {
            throw new Error("INVALID_CLASS_DAY");
          }

          // --------------------------------------------
          // Central scheduling protection
          // --------------------------------------------

          await ensureSessionAvailable(
            tx,
            weeklyClass.id,
            selection.parsedDate,
          );

          // --------------------------------------------
          // Capacity protection
          // --------------------------------------------

          const bookedCount = await tx.weeklyClassBooking.count({
            where: {
              weeklyClassId: weeklyClass.id,

              classDate: selection.parsedDate,

              status: {
                in: ACTIVE_STATUSES,
              },
            },
          });

          if (bookedCount >= weeklyClass.capacity) {
            throw new Error("CLASS_FULL");
          }

          // --------------------------------------------
          // Duplicate booking protection
          // --------------------------------------------

          const existingBooking = await tx.weeklyClassBooking.findFirst({
            where: {
              weeklyClassId: weeklyClass.id,

              classDate: selection.parsedDate,

              guestEmail,

              status: {
                in: ACTIVE_STATUSES,
              },
            },
          });

          if (existingBooking) {
            throw new Error("ALREADY_BOOKED");
          }

          // --------------------------------------------
          // Create booking
          // --------------------------------------------

          const booking = await tx.weeklyClassBooking.create({
            data: {
              bookingReference: reference,

              guestFirstName,
              guestLastName,
              guestEmail,
              guestPhone,

              weeklyClassId: weeklyClass.id,

              classDate: selection.parsedDate,

              priceCents: weeklyClass.priceCents,

              marketingConsent,

              notes: cleanString(notes) || null,

              status: "PENDING",
            },

            include: bookingInclude,
          });

          // --------------------------------------------
          // Create notification records
          // --------------------------------------------

          await createBookingNotifications(tx, booking.id);

          createdBookings.push(booking);
        }

        return createdBookings;
      },

      {
        isolationLevel: "Serializable",
        maxWait: 10000,
        timeout: 60000,
      },
    );

    // --------------------------------------------------
    // Successful booking response
    // --------------------------------------------------

    return res.status(201).json({
      success: true,

      message: "Your booking request has been received.",

      bookingReference: reference,

      status: "PENDING",

      paymentMethod: "PAY_AT_STUDIO",

      classCount: bookings.length,

      totalCents: bookings.reduce(
        (total, booking) => total + booking.priceCents,
        0,
      ),

      bookings,
    });
  } catch (error) {
    console.error("Create weekly booking error:", error);

    // --------------------------------------------------
    // Booking error mapping
    // --------------------------------------------------

    const errors = {
      STUDIO_CANCELLED: [
        409,
        "All classes are cancelled on the selected date.",
      ],

      CLASS_CANCELLED: [
        409,
        "One of the selected class sessions has been cancelled.",
      ],

      CLASS_NOT_AVAILABLE: [404, "This class is no longer available."],

      INVALID_CLASS_DAY: [
        400,
        "The selected date does not match the class day.",
      ],

      INVALID_CLASS_SCHEDULE: [
        409,
        "This class has an invalid schedule. Please contact the studio.",
      ],

      ROOM_NOT_AVAILABLE: [
        409,
        "The room for this class is currently unavailable.",
      ],

      EVENT_CONFLICT: [
        409,
        "This class conflicts with a scheduled special event.",
      ],

      ROOM_SCHEDULE_CONFLICT: [
        409,
        "This class conflicts with another scheduled studio activity.",
      ],

      CLASS_FULL: [409, "One of the selected classes is fully booked."],

      ALREADY_BOOKED: [
        409,
        "You already have an active booking for this class.",
      ],
    };

    if (Object.hasOwn(errors, error.message)) {
      const [status, message] = errors[error.message];

      return res.status(status).json({
        message,
      });
    }

    // --------------------------------------------------
    // Concurrent transaction protection
    // --------------------------------------------------

    if (error.code === "P2034") {
      return res.status(409).json({
        message: "Booking availability changed. Please try again.",
      });
    }

    return res.status(500).json({
      message: "Unable to complete your booking. Please try again.",
    });
  }
};

// ======================================================
// GET WEEKLY BOOKINGS
// GET /api/weekly-bookings
// Manager / Admin / Instructor
// ======================================================

export const getWeeklyBookings = async (req, res) => {
  try {
    // --------------------------------------------------
    // Authentication and authorization
    // --------------------------------------------------

    const userId = req.user?.id || req.user?.userId;

    const role = req.user?.role;

    if (!userId || !role) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    if (!["MANAGER", "ADMIN", "INSTRUCTOR"].includes(role)) {
      return res.status(403).json({
        message: "You do not have permission to view bookings.",
      });
    }

    // --------------------------------------------------
    // Booking filters
    // --------------------------------------------------

    const { status, classDate, weeklyClassId } = req.query;

    const where = {};

    // Instructors can only view their own classes.

    if (role === "INSTRUCTOR") {
      where.weeklyClass = {
        instructorId: userId,
      };
    }

    // --------------------------------------------------
    // Status filter
    // --------------------------------------------------

    if (status) {
      if (!["PENDING", "CONFIRMED", "CANCELLED"].includes(status)) {
        return res.status(400).json({
          message: "Invalid booking status.",
        });
      }

      where.status = status;
    }

    // --------------------------------------------------
    // Class date filter
    // --------------------------------------------------

    if (classDate) {
      const parsedDate = parseClassDate(classDate);

      if (!parsedDate) {
        return res.status(400).json({
          message: "Invalid class date.",
        });
      }

      where.classDate = parsedDate;
    }

    // --------------------------------------------------
    // Weekly class filter
    // --------------------------------------------------

    if (weeklyClassId) {
      where.weeklyClassId = weeklyClassId;
    }

    // --------------------------------------------------
    // Retrieve bookings
    // --------------------------------------------------

    const bookings = await prisma.weeklyClassBooking.findMany({
      where,

      include: bookingInclude,

      orderBy: [{ classDate: "asc" }, { createdAt: "desc" }],

      take: 100,
    });

    return res.status(200).json({
      success: true,

      count: bookings.length,

      bookings,
    });
  } catch (error) {
    console.error("Get weekly bookings error:", error);

    return res.status(500).json({
      message: "Unable to load bookings.",
    });
  }
};

// ======================================================
// UPDATE WEEKLY BOOKING STATUS
// PATCH /api/weekly-bookings/:id/status
// Manager / Admin
// ======================================================

export const updateWeeklyBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const { status } = req.body ?? {};

    // --------------------------------------------------
    // Validate requested status
    // --------------------------------------------------

    if (!["CONFIRMED", "CANCELLED"].includes(status)) {
      return res.status(400).json({
        message: "Status must be CONFIRMED or CANCELLED.",
      });
    }

    // --------------------------------------------------
    // Protected status update transaction
    // --------------------------------------------------

    const booking = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.weeklyClassBooking.findUnique({
          where: {
            id,
          },
        });

        if (!existing) {
          throw new Error("BOOKING_NOT_FOUND");
        }

        // ----------------------------------------------
        // Prevent cancelled booking reactivation
        // ----------------------------------------------

        if (existing.status === "CANCELLED" && status === "CONFIRMED") {
          throw new Error("CANNOT_REACTIVATE");
        }

        // ----------------------------------------------
        // Verify availability before confirmation
        // ----------------------------------------------

        if (status === "CONFIRMED") {
          await ensureSessionAvailable(
            tx,
            existing.weeklyClassId,
            existing.classDate,
          );
        }

        // ----------------------------------------------
        // Repeated status update protection
        // ----------------------------------------------

        if (existing.status === status) {
          return tx.weeklyClassBooking.findUnique({
            where: {
              id,
            },

            include: bookingInclude,
          });
        }

        // ----------------------------------------------
        // Update booking status
        // ----------------------------------------------

        const updated = await tx.weeklyClassBooking.update({
          where: {
            id,
          },

          data: {
            status,
          },

          include: bookingInclude,
        });

        // ----------------------------------------------
        // Confirmation notifications
        // ----------------------------------------------

        if (status === "CONFIRMED") {
          await createBookingNotifications(tx, updated.id);
        } else {
          // --------------------------------------------
          // Cancel scheduled reminders
          // --------------------------------------------

          await cancelBookingReminders(tx, updated.id);

          // --------------------------------------------
          // Cancel unsent booking notifications
          // --------------------------------------------

          await tx.notificationDelivery.updateMany({
            where: {
              weeklyBookingId: updated.id,

              status: {
                in: ["PENDING", "FAILED"],
              },

              type: {
                in: ["BOOKING_RECEIVED", "BOOKING_CONFIRMED"],
              },
            },

            data: {
              status: "CANCELLED",
            },
          });
        }

        return updated;
      },

      {
        isolationLevel: "Serializable",
        maxWait: 10000,
        timeout: 60000,
      },
    );

    return res.status(200).json({
      success: true,

      message: `Booking ${status.toLowerCase()} successfully.`,

      booking,
    });
  } catch (error) {
    // --------------------------------------------------
    // Cancellation protection
    // --------------------------------------------------

    if (["STUDIO_CANCELLED", "CLASS_CANCELLED"].includes(error.message)) {
      return res.status(409).json({
        message: "Cannot confirm a booking for a cancelled class session.",
      });
    }

    // --------------------------------------------------
    // Scheduling and availability errors
    // --------------------------------------------------

    const availabilityErrors = {
      CLASS_NOT_AVAILABLE: "Cannot confirm a booking for an inactive class.",

      INVALID_CLASS_DAY:
        "The booking date no longer matches the class schedule.",

      INVALID_CLASS_SCHEDULE: "The class schedule is invalid.",

      ROOM_NOT_AVAILABLE: "Cannot confirm a booking for an unavailable room.",

      EVENT_CONFLICT:
        "Cannot confirm a booking that conflicts with a special event.",

      ROOM_SCHEDULE_CONFLICT:
        "Cannot confirm a booking that conflicts with another studio activity.",
    };

    if (Object.hasOwn(availabilityErrors, error.message)) {
      return res.status(409).json({
        message: availabilityErrors[error.message],
      });
    }

    // --------------------------------------------------
    // Booking not found
    // --------------------------------------------------

    if (error.message === "BOOKING_NOT_FOUND") {
      return res.status(404).json({
        message: "Booking not found.",
      });
    }

    // --------------------------------------------------
    // Cancelled booking protection
    // --------------------------------------------------

    if (error.message === "CANNOT_REACTIVATE") {
      return res.status(409).json({
        message:
          "Cancelled bookings cannot be reactivated. Create a new booking.",
      });
    }

    // --------------------------------------------------
    // Concurrent transaction protection
    // --------------------------------------------------

    if (error.code === "P2034") {
      return res.status(409).json({
        message: "Booking changed. Please try again.",
      });
    }

    console.error("Update booking status error:", error);

    return res.status(500).json({
      message: "Unable to update booking.",
    });
  }
};
