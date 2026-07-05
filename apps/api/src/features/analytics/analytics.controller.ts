import { Request, Response, NextFunction } from "express";
import { successResponse } from "@/utils/response";
import { getByCategory, getDailyTrend, getMonthly, getSummary } from "@/features/analytics/analytics.service";
import { dateRangeSchema, monthlySchema } from "@/features/analytics/analytics.schema";

export const summary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { from, to } = dateRangeSchema.parse(req.query);
    const result = await getSummary(req.user?.id ?? "", from, to);
    res.json(successResponse(result));
  } catch (error) {
    next(error);
  }
};

export const byCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { from, to } = dateRangeSchema.parse(req.query);
    const result = await getByCategory(req.user?.id ?? "", from, to);
    res.json(successResponse(result));
  } catch (error) {
    next(error);
  }
};

export const dailyTrend = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { from, to } = dateRangeSchema.parse(req.query);
    const result = await getDailyTrend(req.user?.id ?? "", from, to);
    res.json(successResponse(result));
  } catch (error) {
    next(error);
  }
};

export const monthly = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { months } = monthlySchema.parse(req.query);
    const monthsValue = Number(months ?? 6);
    const result = await getMonthly(req.user?.id ?? "", monthsValue);
    res.json(successResponse(result));
  } catch (error) {
    next(error);
  }
};
