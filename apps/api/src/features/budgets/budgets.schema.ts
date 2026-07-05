import { z } from "zod";

export const createBudgetSchema = z.object({
  categoryId: z.string().min(1),
  amount: z.number().positive(),
  period: z.enum(["MONTHLY", "WEEKLY"])
});

export const updateBudgetSchema = z.object({
  amount: z.number().positive()
});
