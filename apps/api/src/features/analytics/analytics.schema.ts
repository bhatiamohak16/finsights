import { z } from "zod";

export const dateRangeSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1)
});

export const monthlySchema = z.object({
  months: z.string().optional()
});
