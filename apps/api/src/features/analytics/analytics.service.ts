import crypto from "crypto";
import { prisma } from "@finsight/db";
import { getRedis } from "@/config/redis";
import { AppError } from "@/middleware/error.middleware";
import { getDailyTotals, getMonthlyTotals, getSummaryByCategory } from "@/features/expenses/expense.repository";

const cacheKey = (endpoint: string, userId: string, params: Record<string, string | number | undefined>) => {
  const hash = crypto.createHash("md5").update(JSON.stringify(params)).digest("hex");
  return `analytics:${endpoint}:${userId}:${hash}`;
};

const withCache = async <T>(key: string, fetcher: () => Promise<T>): Promise<T> => {
  try {
    const redis = getRedis();
    const cached = await redis.get(key);
    if (cached) {
      return JSON.parse(cached) as T;
    }
    const value = await fetcher();
    await redis.set(key, JSON.stringify(value), "EX", 60 * 60);
    return value;
  } catch (error) {
    throw new AppError("Analytics cache failed", "ANALYTICS_CACHE", 500);
  }
};

export const getSummary = async (userId: string, from: string, to: string) => {
  try {
    const key = cacheKey("summary", userId, { from, to });
    return await withCache(key, async () => {
      const start = new Date(from);
      const end = new Date(to);
      const aggregate = await prisma.expense.aggregate({
        where: { userId, deletedAt: null, date: { gte: start, lte: end } },
        _sum: { amount: true },
        _count: { _all: true }
      });

      const totalSpend = Number(aggregate._sum.amount ?? 0);
      const totalExpenses = aggregate._count._all;
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      const avgDaily = totalSpend / days;

      const byCategory = await getSummaryByCategory(userId, start, end);
      const topCategory = byCategory.sort(
        (a: { _sum: { amount: any } }, b: { _sum: { amount: any } }) =>
          Number(b._sum.amount ?? 0) - Number(a._sum.amount ?? 0)
      )[0];
      const topCategoryRecord = topCategory
        ? await prisma.category.findUnique({ where: { id: topCategory.categoryId } })
        : null;

      const topMerchantAgg = await prisma.expense.groupBy({
        by: ["merchant"],
        where: { userId, deletedAt: null, date: { gte: start, lte: end }, merchant: { not: null } },
        _sum: { amount: true },
        orderBy: { _sum: { amount: "desc" } },
        take: 1
      });

      const topMerchant = topMerchantAgg[0]?.merchant ?? null;

      const prevStart = new Date(start);
      prevStart.setDate(prevStart.getDate() - days);
      const prevEnd = new Date(start);
      const prevAgg = await prisma.expense.aggregate({
        where: { userId, deletedAt: null, date: { gte: prevStart, lte: prevEnd } },
        _sum: { amount: true }
      });
      const prevTotal = Number(prevAgg._sum.amount ?? 0);
      const vsLastPeriod = prevTotal === 0 ? 0 : ((totalSpend - prevTotal) / prevTotal) * 100;

      return {
        totalSpend,
        totalExpenses,
        avgDaily,
        topCategory: topCategoryRecord
          ? { id: topCategoryRecord.id, name: topCategoryRecord.name, color: topCategoryRecord.color, icon: topCategoryRecord.icon }
          : null,
        topMerchant,
        vsLastPeriod
      };
    });
  } catch (error) {
    throw new AppError("Failed to load summary", "ANALYTICS_SUMMARY", 500);
  }
};

export const getByCategory = async (userId: string, from: string, to: string) => {
  try {
    const key = cacheKey("by-category", userId, { from, to });
    return await withCache(key, async () => {
      const start = new Date(from);
      const end = new Date(to);
      const grouped = await getSummaryByCategory(userId, start, end);
      const categories = await prisma.category.findMany({ where: { userId, deletedAt: null } });

      return grouped.map((item: { categoryId: string; _sum: { amount: any }; _count: { _all: number } }) => {
        const category = categories.find((c: { id: string }) => c.id === item.categoryId);
        const total = Number(item._sum.amount ?? 0);
        const budget = category?.monthlyBudget ? Number(category.monthlyBudget) : null;
        const budgetPct = budget ? (total / budget) * 100 : null;
        const burnRate = budget ? total / budget : null;
        return {
          categoryId: item.categoryId,
          name: category?.name ?? "Unknown",
          color: category?.color ?? "#CBD5F5",
          icon: category?.icon ?? "circle",
          total,
          count: item._count._all,
          budget,
          budgetPct,
          burnRate
        };
      });
    });
  } catch (error) {
    throw new AppError("Failed to load category analytics", "ANALYTICS_CATEGORY", 500);
  }
};

export const getDailyTrend = async (userId: string, from: string, to: string) => {
  try {
    const key = cacheKey("daily-trend", userId, { from, to });
    return await withCache(key, async () => {
      const start = new Date(from);
      const end = new Date(to);
      const totals = await getDailyTotals(userId, start, end);
      return totals.map((item: { date: string; total: any }) => ({
        date: item.date,
        total: Number(item.total)
      }));
    });
  } catch (error) {
    throw new AppError("Failed to load daily trend", "ANALYTICS_DAILY", 500);
  }
};

export const getMonthly = async (userId: string, months: number) => {
  try {
    const key = cacheKey("monthly", userId, { months });
    return await withCache(key, async () => {
      const totals = await getMonthlyTotals(userId, months);
      return totals.map((item: { month: string; total: any; expenseCount: number }) => ({
        month: item.month,
        total: Number(item.total),
        expenseCount: Number(item.expenseCount)
      }));
    });
  } catch (error) {
    throw new AppError("Failed to load monthly analytics", "ANALYTICS_MONTHLY", 500);
  }
};
