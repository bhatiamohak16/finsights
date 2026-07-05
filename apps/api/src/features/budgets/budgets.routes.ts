import { Router } from "express";
import { requireAuth } from "@/middleware/auth.middleware";
import { budgetStatus, getBudgets, postBudget, putBudget, removeBudget } from "@/features/budgets/budgets.controller";

export const budgetsRouter = Router();

budgetsRouter.use(requireAuth);
budgetsRouter.get("/", getBudgets);
budgetsRouter.post("/", postBudget);
budgetsRouter.put("/:id", putBudget);
budgetsRouter.delete("/:id", removeBudget);
budgetsRouter.get("/status", budgetStatus);
