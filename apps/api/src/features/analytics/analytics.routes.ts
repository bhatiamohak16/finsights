import { Router } from "express";
import { requireAuth } from "@/middleware/auth.middleware";
import { byCategory, dailyTrend, monthly, summary } from "@/features/analytics/analytics.controller";

export const analyticsRouter = Router();

analyticsRouter.use(requireAuth);
analyticsRouter.get("/summary", summary);
analyticsRouter.get("/by-category", byCategory);
analyticsRouter.get("/daily-trend", dailyTrend);
analyticsRouter.get("/monthly", monthly);
