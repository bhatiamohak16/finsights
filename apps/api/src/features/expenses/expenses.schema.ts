import { z } from "zod";

export const createExpenseSchema = z.object({
  amount: z.number().positive(),
  categoryId: z.string().min(1),
  merchant: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
  date: z.string().min(1),
  source: z.enum(["MANUAL", "VOICE", "CHAT"]),
  isRecurring: z.boolean().optional()
});

export const updateExpenseSchema = z.object({
  amount: z.number().positive().optional(),
  categoryId: z.string().min(1).optional(),
  merchant: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
  date: z.string().min(1).optional(),
  source: z.enum(["MANUAL", "VOICE", "CHAT"]).optional(),
  isRecurring: z.boolean().optional()
});

export const bulkExpenseSchema = z.array(createExpenseSchema).max(50);

export const listExpenseSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  categoryId: z.string().optional(),
  search: z.string().optional(),
  cursor: z.string().optional(),
  limit: z.string().optional()
});
