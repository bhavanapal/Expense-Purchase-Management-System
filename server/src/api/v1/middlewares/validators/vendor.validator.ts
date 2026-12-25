import { z } from "zod";

export const createVendorSchema = z.object({
  body: z.object({
    vendorName: z.string().trim().min(2),
    contactNumber: z.string().trim().min(7).max(20),
    gstin: z.string().trim().optional().default(""),
    registrationStatus: z.enum([
      "Registered",
      "Unregistered"
    ]).optional().default("Unregistered"),
    address: z.string().trim().min(3)
  })
});

export const updateVendorSchema = z.object({
  body: z.object({
    vendorName: z.string().trim().min(2).optional(),
    contactNumber: z.string().trim().min(7).max(20).optional(),
    gstin: z.string().trim().optional(),
    registrationStatus: z.enum([
      "Registered",
      "Unregistered"
    ]).optional(),
    address: z.string().trim().min(3).optional()
  }).refine(data => Object.keys(data).length > 0, {
    message: "At least one field must be provided"
  })
});