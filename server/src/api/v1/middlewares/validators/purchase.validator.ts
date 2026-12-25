import { z } from "zod";

export const createPurchaseSchema = z.object({
  body: z.object({
    purchaseDate: z.coerce.date(),
    vendor: z.string().regex(/^[a-f\d]{24}$/i),
    invoiceNumber: z.string().trim().min(1),
    purchaseCategory: z.string().trim().min(1),
    taxableAmount: z.number().positive(),
    gstApplicable: z.boolean(),
    gstRate: z.number().min(0).max(100).optional().default(0)
  })
});

export const updatePurchaseSchema = z.object({
  body: z.object({
    purchaseDate: z.coerce.date().optional(),
    vendor: z.string().regex(/^[a-f\d]{24}$/i).optional(),
    invoiceNumber: z.string().trim().min(1).optional(),
    purchaseCategory: z.string().trim().min(1).optional(),
    taxableAmount: z.number().positive().optional(),
    gstApplicable: z.boolean().optional(),
    gstRate: z.number().min(0).max(100).optional()
  }).refine(data => Object.keys(data).length > 0, {
    message: "At least one field must be provided"
  })
});

export const purchasePaymentSchema = z.object({
  body: z.object({
    date: z.coerce.date().optional(),
    amount: z.number().positive(),
    paymentMode: z.enum(["Cash", "UPI", "Bank", "Card"]),
    remarks: z.string().optional().default("")
  })
});