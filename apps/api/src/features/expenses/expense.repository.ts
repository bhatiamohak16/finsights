import { Prisma } from "@prisma/client";
import { prisma } from "@finsight/db";

export interface ExpenseFilters {
  from?: Date;
  to?: Date;
  categoryId?: string;
  search?: string;
  cursor?: { date: Date; id: string } | null;
  limit?: number;
}

export const findMany = async (userId: string, filters: ExpenseFilters) => {
  try {
    const limit = filters.limit ?? 20;
    const where: Prisma.ExpenseWhereInput = {
      userId,
      deletedAt: null,
      ...(filters.from || filters.to
        ? {
            date: {
              ...(filters.from ? { gte: filters.from } : {}),
              ...(filters.to ? { lte: filters.to } : {})
            }
          }
        : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {})
    };

    if (filters.search) {
      where.OR = [
        { merchant: { contains: filters.search, mode: "insensitive" } },
        { note: { contains: filters.search, mode: "insensitive" } }
      ];
    }

    if (filters.cursor) {
      where.OR = [
        ...(where.OR ?? []),
        {
          date: { lt: filters.cursor.date }
        },
        {
          AND: [
            { date: { equals: filters.cursor.date } },
            { id: { lt: filters.cursor.id } }
          ]
        }
      ];
    }

    const items = await prisma.expense.findMany({
      where,
      orderBy: [{ date: "desc" }, { id: "desc" }],
      take: limit,
      include: { category: true }
    });

    return items;
  } catch (error) {
    throw error;
  }
};

export const findById = async (id: string, userId: string) => {
  try {
    return await prisma.expense.findFirst({
      where: { id, userId, deletedAt: null },
      include: { category: true }
    });
  } catch (error) {
    throw error;
  }
};

export const createExpense = async (data: Prisma.ExpenseCreateInput) => {
  try {
    return await prisma.expense.create({ data });
  } catch (error) {
    throw error;
  }
};

export const updateExpense = async (id: string, userId: string, data: Prisma.ExpenseUpdateInput) => {
  try {
    const existing = await prisma.expense.findFirst({ where: { id, userId, deletedAt: null } });
    if (!existing) return null;
    return await prisma.expense.update({ where: { id }, data });
  } catch (error) {
    throw error;
  }
};

export const softDelete = async (id: string, userId: string) => {
  try {
    const existing = await prisma.expense.findFirst({ where: { id, userId, deletedAt: null } });
    if (!existing) return null;
    return await prisma.expense.update({ where: { id }, data: { deletedAt: new Date() } });
  } catch (error) {
    throw error;
  }
};

export const getSummaryByCategory = async (userId: string, from: Date, to: Date) => {
  try {
    return await prisma.expense.groupBy({
      by: ["categoryId"],
      where: { userId, deletedAt: null, date: { gte: from, lte: to } },
      _sum: { amount: true },
      _count: { _all: true }
    });
  } catch (error) {
    throw error;
  }
};

export const getDailyTotals = async (userId: string, from: Date, to: Date) => {
  try {
    const totals = await prisma.$queryRaw<
      { date: string; total: Prisma.Decimal }[]
    >`SELECT DATE("date") as date, SUM(amount) as total FROM "Expense" WHERE "userId" = ${userId} AND "deletedAt" IS NULL AND "date" BETWEEN ${from} AND ${to} GROUP BY DATE("date") ORDER BY DATE("date") ASC`;
    return totals;
  } catch (error) {
    throw error;
  }
};

export const getMonthlyTotals = async (userId: string, months: number) => {
  try {
    const totals = await prisma.$queryRaw<
      { month: string; total: Prisma.Decimal; expenseCount: number }[]
    >`SELECT TO_CHAR("date", 'YYYY-MM') as month, SUM(amount) as total, COUNT(*) as "expenseCount" FROM "Expense" WHERE "userId" = ${userId} AND "deletedAt" IS NULL AND "date" >= NOW() - (${months} || ' months')::interval GROUP BY month ORDER BY month ASC`;
    return totals;
  } catch (error) {
    throw error;
  }
};
