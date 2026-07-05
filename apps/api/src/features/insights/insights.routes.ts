import { Router } from "express";
import { requireAuth } from "@/middleware/auth.middleware";
import { generate, getInsights, readInsight } from "@/features/insights/insights.controller";

export const insightsRouter = Router();

insightsRouter.use(requireAuth);
insightsRouter.get("/", getInsights);
insightsRouter.patch("/:id/read", readInsight);
insightsRouter.post("/generate", generate);
