import { z } from "zod";

export const manualPaymentSchema = z
  .object({
    orderId: z.string().uuid(),

    method: z.enum(["CASH", "ZELLE", "BANK_TRANSFER", "CARD", "OTHER"]),

    amountCents: z.number().int().positive().max(2147483647),

    idempotencyKey: z.string().uuid(),

    externalReference: z.string().trim().min(1).max(150).optional(),

    notes: z.string().trim().max(500).optional(),
  })
  .strict()
  .superRefine((data, context) => {
    if (data.method !== "CASH" && !data.externalReference) {
      context.addIssue({
        code: "custom",
        path: ["externalReference"],
        message: "A payment reference is required for non-cash payments.",
      });
    }
  });
