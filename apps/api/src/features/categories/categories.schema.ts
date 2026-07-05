import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(1),
  icon: z.string().min(1),
  color: z.string().regex(/^#([0-9a-fA-F]{6})$/)
});

export const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  icon: z.string().min(1).optional(),
  color: z.string().regex(/^#([0-9a-fA-F]{6})$/).optional(),
  monthlyBudget: z.number().positive().optional()
});
