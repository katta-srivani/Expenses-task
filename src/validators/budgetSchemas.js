import { z } from "zod";

export const budgetSchema = z.object({
  body: z.object({
    monthlyLimit: z.coerce
      .number({ invalid_type_error: "Monthly budget must be a number" })
      .positive("Monthly budget must be greater than 0")
      .max(100000000, "Monthly budget is too high"),
    warningPercent: z.coerce
      .number()
      .min(50, "Warning percent must be at least 50")
      .max(100, "Warning percent cannot exceed 100")
      .default(90)
  })
});
