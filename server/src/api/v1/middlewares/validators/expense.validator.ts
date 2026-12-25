import { z } from "zod";

const categories = [
  "Rent",
  "Electricity",
  "Internet",
  "Travel",
  "Stationery",
  "Maintenance",
  "Employee Expenses",
  "Miscellaneous"
] as const;

const paymentModes = ["Cash", "UPI", "Bank", "Card"] as const;

export const createExpenseSchema = z.object({
  body: z.object({
    date: z.coerce.date(),
    description: z.string().trim().min(1),
    category: z.enum(categories),
    amount: z.number().positive(),
    paymentMode: z.enum(paymentModes),
    gstApplicable: z.boolean(),
    gstRate: z.number().min(0).max(100).optional().default(0),
    billReference: z.string().optional().default("")
  })
});

export const updateExpenseSchema = z.object({
  body: z.object({
    date: z.coerce.date().optional(),
    description: z.string().trim().min(1).optional(),
    category: z.enum(categories).optional(),
    amount: z.number().positive().optional(),
    paymentMode: z.enum(paymentModes).optional(),
    gstApplicable: z.boolean().optional(),
    gstRate: z.number().min(0).max(100).optional(),
    billReference: z.string().optional()
  }).refine(data => Object.keys(data).length > 0, {
    message: "At least one field must be provided"
  })
});











// import { z } from "zod";

// export const createExpenseSchema = z.object({
//   body: z.object({
//     title: z.string().min(2).max(150),
//     category: z.string().regex(/^[a-f\d]{24}$/i),
//     amountMinor: z.number().int().positive().safe(),
//     expenseDate: z.coerce.date(),
//     description: z.string().max(1000).optional(),
//     vendor: z.string().regex(/^[a-f\d]{24}$/i).optional()
//   })
// });