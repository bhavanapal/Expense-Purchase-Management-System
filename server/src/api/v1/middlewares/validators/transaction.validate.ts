import { z } from "zod";

export const createTransactionSchema = z.object({
  body: z.object({
    date: z.coerce.date().optional(),
    transactionType: z.enum(["Income", "Expense"]),
    description: z.string().trim().min(1),
    reference: z.string().optional().default(""),
    paymentMode: z.enum(["Cash", "UPI", "Bank", "Card"]),
    amount: z.number().positive(),
    remarks: z.string().optional().default("")
  })
});