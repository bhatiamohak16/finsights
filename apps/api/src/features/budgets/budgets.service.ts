import { Prisma } from "@prisma/client";
import { prisma } from "@finsight/db";
import { AppError } from "@/middleware/error.middleware";

export const listBudgets = async (userId: string) => {
  try {
    return await prisma.budget.findMany({
      where: { userId, isActive: true },
      include: { category: true }
    });
  } catch (error) {
    throw new AppError("Failed to load budgets", "BUDGET_LIST", 500);
  }
};

export const upsertBudget = async (userId: string, data: { categoryId: string; amount: number; period: "MONTHLY" | "WEEKLY" }) => {
  try {
    return await prisma.budget.upsert({
      where: {
        userId_categoryId_period: {
          userId,
          categoryId: data.categoryId,
          period: data.period
        }
      },
      update: { amount: new Prisma.Decimal(data.amount), isActive: true },
      create: {
        userId,
        categoryId: data.categoryId,
        amount: new Prisma.Decimal(data.amount),
        period: data.period,
        startDate: new Date(),
        isActive: true
      }
    });
  } catch (error) {
    throw new AppError("Failed to create budget", "BUDGET_CREATE", 500);
  }
};

export const updateBudget = async (userId: string, id: string, amount: number) => {
  try {
    const budget = await prisma.budget.findFirst({ where: { id, userId } });
    if (!budget) {
      throw new AppError("Budget not found", "BUDGET_NOT_FOUND", 404);
    }
    return await prisma.budget.update({
      where: { id },
      data: { amount: new Prisma.Decimal(amount) }
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Failed to update budget", "BUDGET_UPDATE", 500);
  }
};

export const deactivateBudget = async (userId: string, id: string) => {
  try {
    const budget = await prisma.budget.findFirst({ where: { id, userId } });
    if (!budget) {
      throw new AppError("Budget not found", "BUDGET_NOT_FOUND", 404);
    }
    return await prisma.budget.update({ where: { id }, data: { isActive: false } });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Failed to delete budget", "BUDGET_DELETE", 500);
  }
};

export const getBudgetStatus = async (userId: string) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const daysElapsed = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    const budgets = await prisma.budget.findMany({
      where: { userId, isActive: true, period: "MONTHLY" },
      include: { category: true }
    });

    const result = await Promise.all(
      budgets.map(async (budget: { categoryId: string; amount: Prisma.Decimal; category: { name: string; color: string; icon: string } }) => {
        const spentAgg = await prisma.expense.aggregate({
          where: {
            userId,
            categoryId: budget.categoryId,
            deletedAt: null,
            date: { gte: startOfMonth }
          },
          _sum: { amount: true }
        });

        const spent = Number(spentAgg._sum.amount ?? 0);
        const budgetAmount = Number(budget.amount);
        const remaining = budgetAmount - spent;
        const burnRate = budgetAmount > 0 ? (spent / budgetAmount) / (daysElapsed / daysInMonth) : 0;
        const alertLevel = spent >= budgetAmount ? "danger" : spent >= budgetAmount * 0.85 ? "warning" : "ok";

        return {
          categoryId: budget.categoryId,
          name: budget.category.name,
          color: budget.category.color,
          icon: budget.category.icon,
          budget: budgetAmount,
          spent,
          remaining,
          burnRate,
          daysLeft: daysInMonth - daysElapsed,
          alertLevel
        };
      })
    );

    return result;
  } catch (error) {
    throw new AppError("Failed to load budget status", "BUDGET_STATUS", 500);
  }
};
