import { Request, Response, NextFunction } from "express";
import { bulkExpenseSchema, createExpenseSchema, listExpenseSchema, updateExpenseSchema } from "@/features/expenses/expenses.schema";
import { bulkCreateExpenses, createExpense, deleteExpense, listExpenses, updateExpense } from "@/features/expenses/expenses.service";
import { successResponse } from "@/utils/response";
import { idParamSchema } from "@/utils/validation";

export const getExpenses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const query = listExpenseSchema.parse(req.query);
    const result = await listExpenses(req.user?.id ?? "", query);
    res.json(successResponse(result.items, { cursor: result.cursor }));
  } catch (error) {
    next(error);
  }
};

export const postExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = createExpenseSchema.parse(req.body);
    const expense = await createExpense(req.user?.id ?? "", payload);
    res.json(successResponse(expense));
  } catch (error) {
    next(error);
  }
};

export const putExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = updateExpenseSchema.parse(req.body);
    const { id } = idParamSchema.parse(req.params);
    const expense = await updateExpense(req.user?.id ?? "", id, payload);
    res.json(successResponse(expense));
  } catch (error) {
    next(error);
  }
};

export const removeExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const expense = await deleteExpense(req.user?.id ?? "", id);
    res.json(successResponse(expense));
  } catch (error) {
    next(error);
  }
};

export const bulkExpenses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = bulkExpenseSchema.parse(req.body);
    await bulkCreateExpenses(req.user?.id ?? "", payload);
    res.json(successResponse({ ok: true }));
  } catch (error) {
    next(error);
  }
};
