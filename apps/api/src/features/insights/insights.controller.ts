import { Request, Response, NextFunction } from "express";
import { successResponse } from "@/utils/response";
import { generateInsights, listInsights, markRead } from "@/features/insights/insights.service";
import { idParamSchema } from "@/utils/validation";

export const getInsights = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const insights = await listInsights(req.user?.id ?? "");
    res.json(successResponse(insights));
  } catch (error) {
    next(error);
  }
};

export const readInsight = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const insight = await markRead(req.user?.id ?? "", id);
    res.json(successResponse(insight));
  } catch (error) {
    next(error);
  }
};

export const generate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await generateInsights(req.user?.id ?? "");
    res.json(successResponse({ ok: true }));
  } catch (error) {
    next(error);
  }
};
