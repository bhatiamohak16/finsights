import { Router } from "express";
import { requireAuth } from "@/middleware/auth.middleware";
import { bulkExpenses, getExpenses, postExpense, putExpense, removeExpense } from "@/features/expenses/expenses.controller";

export const expensesRouter = Router();

expensesRouter.use(requireAuth);
expensesRouter.get("/", getExpenses);
expensesRouter.post("/", postExpense);
expensesRouter.put("/:id", putExpense);
expensesRouter.delete("/:id", removeExpense);
expensesRouter.post("/bulk", bulkExpenses);
