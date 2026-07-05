import { Prisma } from "@prisma/client";
import { prisma } from "@finsight/db";
import { getRedis } from "@/config/redis";
import { AppError } from "@/middleware/error.middleware";
import * as repository from "@/features/expenses/expense.repository";

const decodeCursor = (cursor?: string): { date: Date; id: string } | null => {
  if (!cursor) return null;
  try {
    const decoded = Buffer.from(cursor, "base64").toString("utf-8");
    const [date, id] = decoded.split("|");
    if (!date || !id) return null;
    return { date: new Date(date), id };
  } catch {
    return null;
  }
};

const encodeCursor = (date: Date, id: string): string => {
  return Buffer.from(`${date.toISOString()}|${id}`).toString("base64");
};

const invalidateAnalyticsCache = async (userId: string) => {
  try {
    const redis = getRedis();
    const keys = await redis.keys(`analytics:*:${userId}:*`);
    const summaryKeys = await redis.keys(`summary:*:${userId}:*`);
    const allKeys = [...keys, ...summaryKeys];
    if (allKeys.length > 0) {
      await redis.del(allKeys);
    }
  } catch (error) {
    throw new AppError("Cache invalidation failed", "CACHE_INVALIDATION", 500);
  }
};

const checkBudgets = async (userId: string) => {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const budgets = await prisma.budget.findMany({
      where: { userId, isActive: true },
      include: { category: true }
    });

    for (const budget of budgets) {
      const spent = await prisma.expense.aggregate({
        where: {
          userId,
          categoryId: budget.categoryId,
          deletedAt: null,
          date: { gte: startOfMonth }
        },
        _sum: { amount: true }
      });
      const total = Number(spent._sum.amount ?? 0);
      const limit = Number(budget.amount);
      const pct = limit > 0 ? total / limit : 0;
      if (pct >= 0.8) {
        await prisma.aiInsight.create({
          data: {
            userId,
            type: "ANOMALY",
            title: pct >= 1 ? "Budget exceeded" : "Budget alert",
            body: pct >= 1
              ? `You have exceeded your ${budget.category.name} budget this month.`
              : `You have used ${Math.round(pct * 100)}% of your ${budget.category.name} budget.`
          }
        });
      }
    }
  } catch (error) {
    throw new AppError("Budget check failed", "BUDGET_CHECK", 500);
  }
};

export const listExpenses = async (
  userId: string,
  filters: { from?: string; to?: string; categoryId?: string; search?: string; cursor?: string; limit?: string }
) => {
  try {
    const cursor = decodeCursor(filters.cursor);
    const items = await repository.findMany(userId, {
      from: filters.from ? new Date(filters.from) : undefined,
      to: filters.to ? new Date(filters.to) : undefined,
      categoryId: filters.categoryId,
      search: filters.search,
      cursor,
      limit: filters.limit ? Number(filters.limit) : 20
    });
    const last = items[items.length - 1];
    const nextCursor = last ? encodeCursor(last.date, last.id) : null;
    return { items, cursor: nextCursor };
  } catch (error) {
    throw new AppError("Failed to list expenses", "EXPENSE_LIST", 500);
  }
};

export const createExpense = async (userId: string, data: {
  amount: number;
  categoryId: string;
  merchant?: string | null;
  note?: string | null;
  date: string;
  source: "MANUAL" | "VOICE" | "CHAT";
  isRecurring?: boolean;
}) => {
  try {
    const expense = await repository.createExpense({
      user: { connect: { id: userId } },
      category: { connect: { id: data.categoryId } },
      amount: new Prisma.Decimal(data.amount),
      currency: "INR",
      merchant: data.merchant ?? null,
      note: data.note ?? null,
      date: new Date(data.date),
      source: data.source,
      isRecurring: data.isRecurring ?? false
    });
    await invalidateAnalyticsCache(userId);
    await checkBudgets(userId);
    return expense;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Failed to create expense", "EXPENSE_CREATE", 500);
  }
};

export const updateExpense = async (userId: string, id: string, data: {
  amount?: number;
  categoryId?: string;
  merchant?: string | null;
  note?: string | null;
  date?: string;
  source?: "MANUAL" | "VOICE" | "CHAT";
  isRecurring?: boolean;
}) => {
  try {
    const updated = await repository.updateExpense(id, userId, {
      ...(data.amount !== undefined ? { amount: new Prisma.Decimal(data.amount) } : {}),
      ...(data.categoryId ? { category: { connect: { id: data.categoryId } } } : {}),
      ...(data.merchant !== undefined ? { merchant: data.merchant } : {}),
      ...(data.note !== undefined ? { note: data.note } : {}),
      ...(data.date ? { date: new Date(data.date) } : {}),
      ...(data.source ? { source: data.source } : {}),
      ...(data.isRecurring !== undefined ? { isRecurring: data.isRecurring } : {})
    });
    if (!updated) {
      throw new AppError("Expense not found", "EXPENSE_NOT_FOUND", 404);
    }
    await invalidateAnalyticsCache(userId);
    await checkBudgets(userId);
    return updated;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Failed to update expense", "EXPENSE_UPDATE", 500);
  }
};

export const deleteExpense = async (userId: string, id: string) => {
  try {
    const deleted = await repository.softDelete(id, userId);
    if (!deleted) {
      throw new AppError("Expense not found", "EXPENSE_NOT_FOUND", 404);
    }
    await invalidateAnalyticsCache(userId);
    await checkBudgets(userId);
    return deleted;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Failed to delete expense", "EXPENSE_DELETE", 500);
  }
};

export const bulkCreateExpenses = async (userId: string, expenses: Array<{
  amount: number;
  categoryId: string;
  merchant?: string | null;
  note?: string | null;
  date: string;
  source: "MANUAL" | "VOICE" | "CHAT";
  isRecurring?: boolean;
}>) => {
  try {
    const data = expenses.map((expense) => ({
      userId,
      categoryId: expense.categoryId,
      amount: new Prisma.Decimal(expense.amount),
      currency: "INR",
      merchant: expense.merchant ?? null,
      note: expense.note ?? null,
      date: new Date(expense.date),
      source: expense.source,
      isRecurring: expense.isRecurring ?? false
    }));
    await prisma.expense.createMany({ data });
    await invalidateAnalyticsCache(userId);
    await checkBudgets(userId);
  } catch (error) {
    throw new AppError("Bulk create failed", "EXPENSE_BULK", 500);
  }
};
