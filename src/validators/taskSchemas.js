import { z } from "zod";

const optionalDate = z.string().refine((value) => !Number.isNaN(new Date(value).getTime()), "Expense date must be a valid date").optional().nullable();

export const listExpensesSchema = z.object({
  query: z.object({
    category: z.string().trim().max(80).optional(),
    fromDate: z.string().optional(),
    toDate: z.string().optional(),
    search: z.string().trim().max(120).optional(),
    sort: z
  .enum(["dateDesc", "dateAsc", "amountDesc", "amountAsc"])
  .optional()
  .default("dateDesc"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10)
  })
});

export const expenseIdSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  })
});

export const createExpenseSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(120),
    description: z.string().trim().max(1000).optional().or(z.literal("")),
    amount: z.coerce.number({ invalid_type_error: "Amount must be a number" }).positive("Amount must be greater than 0"),
    category: z.string().trim().min(2).max(80),
    expenseDate: optionalDate
  })
});

export const updateExpenseSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({
    title: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(1000).optional().or(z.literal("")),
    amount: z.coerce.number({ invalid_type_error: "Amount must be a number" }).positive("Amount must be greater than 0").optional(),
    category: z.string().trim().min(2).max(80).optional(),
    expenseDate: optionalDate
  }).refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required"
  })
});