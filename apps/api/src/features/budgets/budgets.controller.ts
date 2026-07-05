import { Request, Response, NextFunction } from "express";
import { createBudgetSchema, updateBudgetSchema } from "@/features/budgets/budgets.schema";
import { deactivateBudget, getBudgetStatus, listBudgets, updateBudget, upsertBudget } from "@/features/budgets/budgets.service";
import { successResponse } from "@/utils/response";
import { idParamSchema } from "@/utils/validation";

export const getBudgets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const budgets = await listBudgets(req.user?.id ?? "");
    res.json(successResponse(budgets));
  } catch (error) {
    next(error);
  }
};

export const postBudget = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = createBudgetSchema.parse(req.body);
    const budget = await upsertBudget(req.user?.id ?? "", payload);
    res.json(successResponse(budget));
  } catch (error) {
    next(error);
  }
};

export const putBudget = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = updateBudgetSchema.parse(req.body);
    const { id } = idParamSchema.parse(req.params);
    const budget = await updateBudget(req.user?.id ?? "", id, payload.amount);
    res.json(successResponse(budget));
  } catch (error) {
    next(error);
  }
};

export const removeBudget = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const budget = await deactivateBudget(req.user?.id ?? "", id);
    res.json(successResponse(budget));
  } catch (error) {
    next(error);
  }
};

export const budgetStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const status = await getBudgetStatus(req.user?.id ?? "");
    res.json(successResponse(status));
  } catch (error) {
    next(error);
  }
};
