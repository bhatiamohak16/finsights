import { Router } from "express";
import { requireAuth } from "@/middleware/auth.middleware";
import { rateLimit } from "@/middleware/rateLimit.middleware";
import { parseExpense } from "@/features/ai/ai.controller";

export const aiRouter = Router();

aiRouter.use(requireAuth);
aiRouter.post(
  "/parse-expense",
  rateLimit({ keyPrefix: "ai_parse", windowSeconds: 60, maxRequests: 20 }),
  parseExpense
);
