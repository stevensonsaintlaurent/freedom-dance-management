import { z } from "zod";

// ==========================================
// CUSTOMER INFORMATION
// ==========================================

const firstNameSchema = z
  .string()
  .trim()
  .min(1, "First name is required.")
  .max(80);

const lastNameSchema = z
  .string()
  .trim()
  .min(1, "Last name is required.")
  .max(80);

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.")
  .max(254);

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number.")
  .max(30)
  .regex(/^[+\d().\s-]+$/, "Enter a valid phone number.")
  .refine((value) => {
    const digits = value.replace(/\D/g, "");

    return digits.length >= 7 && digits.length <= 15;
  }, "Enter a valid phone number.");

// ==========================================
// SERVICE DATE
// ==========================================

const serviceDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the YYYY-MM-DD date format.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    );
  }, "Invalid service date.");

// ==========================================
// PRODUCT IDENTIFICATION
// ==========================================

const productIdSchema = z.string().uuid("Invalid product ID.");

// ==========================================
// WEEKLY CLASS ITEM
// ==========================================

const weeklyClassItemSchema = z
  .object({
    type: z.literal("WEEKLY_CLASS"),

    productId: productIdSchema,

    serviceDate: serviceDateSchema,

    quantity: z.literal(1).default(1),
  })
  .strict();

// ==========================================
// MEMBERSHIP ITEM
// ==========================================

const membershipItemSchema = z
  .object({
    type: z.literal("MEMBERSHIP"),

    productId: productIdSchema,

    quantity: z.literal(1).default(1),
  })
  .strict();

// ==========================================
// SUPPORTED CHECKOUT ITEMS
// ==========================================

export const checkoutItemSchema = z.discriminatedUnion("type", [
  weeklyClassItemSchema,
  membershipItemSchema,
]);

// ==========================================
// CART VALIDATION
// ==========================================

const cartSchema = z
  .array(checkoutItemSchema)
  .min(1, "Your cart is empty.")
  .max(10, "A cart can contain up to 10 items.")
  .superRefine((items, context) => {
    const uniqueItems = new Set();

    let membershipCount = 0;

    items.forEach((item, index) => {
      const key = [
        item.type,
        item.productId.toLowerCase(),

        item.type === "WEEKLY_CLASS" ? item.serviceDate : "",
      ].join(":");

      if (uniqueItems.has(key)) {
        context.addIssue({
          code: "custom",
          path: [index],
          message: "Duplicate checkout item.",
        });
      }

      uniqueItems.add(key);

      if (item.type === "MEMBERSHIP") {
        membershipCount++;

        if (membershipCount > 1) {
          context.addIssue({
            code: "custom",
            path: [index],
            message: "Only one membership is allowed per checkout.",
          });
        }
      }
    });
  });

// ==========================================
// CHECKOUT QUOTE REQUEST
// ==========================================

export const checkoutQuoteSchema = z
  .object({
    items: cartSchema,
  })
  .strict();

// ==========================================
// CHECKOUT CUSTOMER
// ==========================================

export const checkoutCustomerSchema = z
  .object({
    firstName: firstNameSchema,
    lastName: lastNameSchema,
    email: emailSchema,
    phone: phoneSchema,
  })
  .strict();

// ==========================================
// IDEMPOTENCY KEY
// ==========================================

const idempotencyKeySchema = z
  .string()
  .uuid("A valid checkout request ID is required.");

// ==========================================
// CREATE CHECKOUT REQUEST
// ==========================================

export const createCheckoutSchema = z
  .object({
    customer: checkoutCustomerSchema,

    items: cartSchema,

    paymentMethod: z.enum(["ONLINE", "PAY_AT_STUDIO", "ZELLE"]),

    idempotencyKey: idempotencyKeySchema,

    marketingConsent: z.boolean().default(false),

    notes: z.string().trim().max(500).optional(),
  })
  .strict();

// ==========================================
// VALIDATION ERROR FORMATTER
// ==========================================

export const formatCheckoutValidationErrors = (error) => {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
};
