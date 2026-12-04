import prisma from "../lib/prisma.js";

// ==========================================
// CHECKOUT CONFIGURATION
// ==========================================

const CURRENCY = "USD";

const MAX_CART_ITEMS = 10;

const MAX_TOTAL_CENTS = 2147483647;

const SUPPORTED_ITEM_TYPES = ["WEEKLY_CLASS", "MEMBERSHIP"];

// ==========================================
// CHECKOUT ERRORS
// ==========================================

export class CheckoutError extends Error {
  constructor(message, statusCode = 400, code = "CHECKOUT_ERROR") {
    super(message);

    this.name = "CheckoutError";
    this.statusCode = statusCode;
    this.status = statusCode;
    this.code = code;
  }
}

// ==========================================
// MONEY VALIDATION
// ==========================================

const validateMoney = (amount) => {
  if (!Number.isSafeInteger(amount) || amount < 0 || amount > MAX_TOTAL_CENTS) {
    throw new CheckoutError("Invalid product price.", 409, "INVALID_PRICE");
  }

  return amount;
};

// ==========================================
// PRODUCT ID VALIDATION
// ==========================================

const validateProductId = (productId) => {
  if (
    typeof productId !== "string" ||
    !productId.trim() ||
    productId.length > 128
  ) {
    throw new CheckoutError(
      "A valid product ID is required.",
      400,
      "INVALID_PRODUCT_ID",
    );
  }

  return productId.trim();
};

// ==========================================
// DATE VALIDATION
// ==========================================

const parseServiceDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new CheckoutError(
      "A valid class date is required.",
      400,
      "INVALID_SERVICE_DATE",
    );
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new CheckoutError("Invalid class date.", 400, "INVALID_SERVICE_DATE");
  }

  return date;
};

const getTodayInVegas = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const DAY_NAMES = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

// ==========================================
// BUILD PRICED ITEM
// ==========================================

const buildPricedItem = ({
  type,
  productId,
  title,
  description = null,
  quantity = 1,
  unitPriceCents,
  serviceDate = null,
  metadata = {},
}) => {
  validateMoney(unitPriceCents);

  const subtotalCents = validateMoney(unitPriceCents * quantity);

  return {
    type,
    productId,
    title,
    description,
    quantity,
    currency: CURRENCY,
    unitPriceCents,
    subtotalCents,
    discountCents: 0,
    taxCents: 0,
    totalCents: subtotalCents,
    serviceDate,
    metadata,
  };
};

// ==========================================
// WEEKLY CLASS PRICING
// ==========================================

const priceWeeklyClass = async (db, item) => {
  const productId = validateProductId(item.productId);

  const serviceDate = parseServiceDate(item.serviceDate);

  const dateString = serviceDate.toISOString().slice(0, 10);

  if (dateString < getTodayInVegas()) {
    throw new CheckoutError(
      "Cannot book a class in the past.",
      400,
      "PAST_CLASS_DATE",
    );
  }

  const weeklyClass = await db.weeklyClass.findUnique({
    where: {
      id: productId,
    },

    select: {
      id: true,
      title: true,
      description: true,
      priceCents: true,
      capacity: true,
      isActive: true,
      dayOfWeek: true,
      startTimeMinutes: true,
      durationMinutes: true,
      instructorId: true,
      roomId: true,
    },
  });

  if (!weeklyClass || !weeklyClass.isActive) {
    throw new CheckoutError(
      "This class is no longer available.",
      404,
      "CLASS_NOT_AVAILABLE",
    );
  }

  const expectedDay = DAY_NAMES[serviceDate.getUTCDay()];

  if (weeklyClass.dayOfWeek !== expectedDay) {
    throw new CheckoutError(
      "The selected date does not match the class schedule.",
      400,
      "INVALID_CLASS_DAY",
    );
  }

  const [studioCancellation, classCancellation, reserved] = await Promise.all([
    db.studioCancellation.findFirst({
      where: {
        classDate: serviceDate,
        isActive: true,
      },
    }),

    db.classCancellation.findFirst({
      where: {
        weeklyClassId: productId,
        classDate: serviceDate,
        isActive: true,
      },
    }),

    db.weeklyClassBooking.count({
      where: {
        weeklyClassId: productId,
        classDate: serviceDate,

        status: {
          in: ["PENDING", "CONFIRMED"],
        },
      },
    }),
  ]);

  if (studioCancellation || classCancellation) {
    throw new CheckoutError(
      "The selected class has been cancelled.",
      409,
      "CLASS_CANCELLED",
    );
  }

  if (reserved >= weeklyClass.capacity) {
    throw new CheckoutError(
      "The selected class is fully booked.",
      409,
      "CLASS_FULL",
    );
  }

  return buildPricedItem({
    type: "WEEKLY_CLASS",
    productId: weeklyClass.id,
    title: weeklyClass.title,
    description: weeklyClass.description,
    quantity: 1,
    unitPriceCents: weeklyClass.priceCents,
    serviceDate,

    metadata: {
      dayOfWeek: weeklyClass.dayOfWeek,
      startTimeMinutes: weeklyClass.startTimeMinutes,
      durationMinutes: weeklyClass.durationMinutes,
      instructorId: weeklyClass.instructorId,
      roomId: weeklyClass.roomId,
    },
  });
};

// ==========================================
// MEMBERSHIP PRICING
// ==========================================

const priceMembership = async (db, item) => {
  const productId = validateProductId(item.productId);

  const plan = await db.membershipPlan.findUnique({
    where: {
      id: productId,
    },

    select: {
      id: true,
      name: true,
      description: true,
      type: true,
      priceCents: true,
      currency: true,
      billingInterval: true,
      commitmentMonths: true,
      validityDays: true,
      unlimitedClasses: true,
      classesPerPeriod: true,
      classesPerWeek: true,
      privateLessonMinutesPerPeriod: true,
      studioMinutesPerWeek: true,
      maxMembers: true,
      benefits: true,
      autoRenewAvailable: true,
      isActive: true,
      isPublic: true,
    },
  });

  if (!plan || !plan.isActive || !plan.isPublic) {
    throw new CheckoutError(
      "This membership is not available.",
      404,
      "MEMBERSHIP_NOT_AVAILABLE",
    );
  }

  if (plan.currency !== CURRENCY) {
    throw new CheckoutError(
      "Unsupported membership currency.",
      409,
      "UNSUPPORTED_CURRENCY",
    );
  }

  return buildPricedItem({
    type: "MEMBERSHIP",
    productId: plan.id,
    title: plan.name,
    description: plan.description,
    quantity: 1,
    unitPriceCents: plan.priceCents,

    metadata: {
      membershipType: plan.type,
      billingInterval: plan.billingInterval,
      commitmentMonths: plan.commitmentMonths,
      validityDays: plan.validityDays,
      unlimitedClasses: plan.unlimitedClasses,
      classesPerPeriod: plan.classesPerPeriod,
      classesPerWeek: plan.classesPerWeek,

      privateLessonMinutesPerPeriod: plan.privateLessonMinutesPerPeriod,

      studioMinutesPerWeek: plan.studioMinutesPerWeek,

      maxMembers: plan.maxMembers,
      benefits: plan.benefits,
      autoRenewAvailable: plan.autoRenewAvailable,
    },
  });
};

// ==========================================
// VALIDATE CART
// ==========================================

const validateCart = (items) => {
  if (
    !Array.isArray(items) ||
    items.length === 0 ||
    items.length > MAX_CART_ITEMS
  ) {
    throw new CheckoutError(
      `Select between 1 and ${MAX_CART_ITEMS} items.`,
      400,
      "INVALID_CART",
    );
  }

  const uniqueItems = new Set();

  let membershipCount = 0;

  for (const item of items) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new CheckoutError(
        "Invalid checkout item.",
        400,
        "INVALID_CART_ITEM",
      );
    }

    if (!SUPPORTED_ITEM_TYPES.includes(item.type)) {
      throw new CheckoutError(
        "This product type is not supported yet.",
        400,
        "UNSUPPORTED_ITEM_TYPE",
      );
    }

    const productId = validateProductId(item.productId);

    const quantity = item.quantity ?? 1;

    if (quantity !== 1) {
      throw new CheckoutError(
        "Only one reservation per selected item is supported.",
        400,
        "INVALID_QUANTITY",
      );
    }

    if (item.type === "MEMBERSHIP") {
      membershipCount++;

      if (membershipCount > 1) {
        throw new CheckoutError(
          "Only one membership can be purchased per checkout.",
          400,
          "MULTIPLE_MEMBERSHIPS",
        );
      }
    }

    const date =
      item.type === "WEEKLY_CLASS"
        ? parseServiceDate(item.serviceDate).toISOString().slice(0, 10)
        : "";

    const key = [item.type, productId, date].join(":");

    if (uniqueItems.has(key)) {
      throw new CheckoutError(
        "Your cart contains duplicate items.",
        409,
        "DUPLICATE_CART_ITEM",
      );
    }

    uniqueItems.add(key);
  }
};

// ==========================================
// CALCULATE CHECKOUT QUOTE
// ==========================================

export const calculateCheckoutQuote = async (items, db = prisma) => {
  validateCart(items);

  const pricedItems = [];

  for (const item of items) {
    switch (item.type) {
      case "WEEKLY_CLASS":
        pricedItems.push(await priceWeeklyClass(db, item));
        break;

      case "MEMBERSHIP":
        pricedItems.push(await priceMembership(db, item));
        break;

      default:
        throw new CheckoutError(
          "Unsupported checkout item.",
          400,
          "UNSUPPORTED_ITEM_TYPE",
        );
    }
  }

  const subtotalCents = validateMoney(
    pricedItems.reduce((total, item) => total + item.subtotalCents, 0),
  );

  const discountCents = 0;
  const taxCents = 0;

  const totalCents = validateMoney(subtotalCents - discountCents + taxCents);

  return {
    currency: CURRENCY,
    itemCount: pricedItems.length,
    subtotalCents,
    discountCents,
    taxCents,
    totalCents,
    items: pricedItems,

    quotedAt: new Date().toISOString(),

    // A quote does not reserve inventory.
    isReservation: false,
  };
};
