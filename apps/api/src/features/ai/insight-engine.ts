import { Budget, Category, Expense } from "@prisma/client";

export interface Anomaly {
  categoryId: string;
  categoryName: string;
  thisWeek: number;
  weeklyAvg: number;
  increasePercent: number;
}

export interface BurnRate {
  categoryId: string;
  categoryName: string;
  budget: number;
  spent: number;
  burnRate: number;
  daysLeft: number;
  projectedTotal: number;
}

export interface RecurringPattern {
  merchant: string;
  avgAmount: number;
  avgInterval: number;
  lastDate: string;
  nextExpectedDate: string;
}

export interface Prediction {
  projected: number;
  lastMonthTotal: number;
  dailyRate: number;
  trend: "up" | "down" | "flat";
}

export interface HealthScore {
  score: number;
  grade: string;
  penalties: string[];
  bonuses: string[];
}

export interface AnalysisResult {
  anomalies: Anomaly[];
  burnRates: BurnRate[];
  recurring: RecurringPattern[];
  prediction: Prediction;
  healthScore: HealthScore;
}

export class InsightEngine {
  private expenses: Expense[];
  private budgets: Budget[];
  private categories: Category[];

  constructor(expenses: Expense[], budgets: Budget[], categories: Category[]) {
    this.expenses = expenses;
    this.budgets = budgets;
    this.categories = categories;
  }

  analyzeAll(): AnalysisResult {
    try {
      const anomalies = this.detectAnomalies();
      const burnRates = this.calcBurnRates();
      const recurring = this.detectRecurring();
      const prediction = this.predictNextMonth();
      const healthScore = this.calcHealthScore(anomalies, burnRates, prediction);

      return { anomalies, burnRates, recurring, prediction, healthScore };
    } catch (error) {
      return {
        anomalies: [],
        burnRates: [],
        recurring: [],
        prediction: { projected: 0, lastMonthTotal: 0, dailyRate: 0, trend: "flat" },
        healthScore: { score: 0, grade: "F", penalties: ["Analysis failed"], bonuses: [] }
      };
    }
  }

  detectAnomalies(): Anomaly[] {
    try {
      const now = new Date();
      const last7 = new Date();
      last7.setDate(now.getDate() - 7);
      const last28 = new Date();
      last28.setDate(now.getDate() - 28);

      const anomalies: Anomaly[] = [];
      for (const category of this.categories) {
        const thisWeek = this.expenses
          .filter((expense) => expense.categoryId === category.id && expense.date >= last7)
          .reduce((sum, expense) => sum + Number(expense.amount), 0);

        const weeklyAvg =
          this.expenses
            .filter((expense) => expense.categoryId === category.id && expense.date >= last28)
            .reduce((sum, expense) => sum + Number(expense.amount), 0) / 4;

        if (weeklyAvg > 0 && thisWeek > weeklyAvg * 1.5 && thisWeek > 200) {
          anomalies.push({
            categoryId: category.id,
            categoryName: category.name,
            thisWeek,
            weeklyAvg,
            increasePercent: ((thisWeek - weeklyAvg) / weeklyAvg) * 100
          });
        }
      }
      return anomalies;
    } catch (error) {
      return [];
    }
  }

  calcBurnRates(): BurnRate[] {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const daysElapsed = now.getDate();
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

      return this.budgets.map((budget) => {
        const spentThisMonth = this.expenses
          .filter((expense) => expense.categoryId === budget.categoryId && expense.date >= startOfMonth)
          .reduce((sum, expense) => sum + Number(expense.amount), 0);

        const burnRate = (spentThisMonth / Number(budget.amount)) / (daysElapsed / daysInMonth);
        const projectedTotal = (spentThisMonth / daysElapsed) * daysInMonth;

        const category = this.categories.find((c) => c.id === budget.categoryId);

        return {
          categoryId: budget.categoryId,
          categoryName: category?.name ?? "Unknown",
          budget: Number(budget.amount),
          spent: spentThisMonth,
          burnRate,
          daysLeft: daysInMonth - daysElapsed,
          projectedTotal
        };
      });
    } catch (error) {
      return [];
    }
  }

  detectRecurring(): RecurringPattern[] {
    try {
      const groups: Record<string, Expense[]> = {};
      this.expenses.forEach((expense) => {
        if (!expense.merchant) return;
        const key = expense.merchant.toLowerCase();
        groups[key] = groups[key] ? [...groups[key], expense] : [expense];
      });

      const results: RecurringPattern[] = [];
      Object.entries(groups).forEach(([merchant, list]) => {
        if (list.length < 3) return;
        const sorted = [...list].sort((a, b) => a.date.getTime() - b.date.getTime());
        const intervals = sorted.slice(1).map((expense, index) => {
          const prev = sorted[index];
          return (expense.date.getTime() - prev.date.getTime()) / (1000 * 60 * 60 * 24);
        });
        const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
        const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length;
        const stddev = Math.sqrt(variance);
        if (stddev < 5 && avgInterval >= 6 && avgInterval <= 35) {
          const avgAmount = list.reduce((sum, e) => sum + Number(e.amount), 0) / list.length;
          const lastDate = sorted[sorted.length - 1].date;
          const nextExpectedDate = new Date(lastDate);
          nextExpectedDate.setDate(nextExpectedDate.getDate() + Math.round(avgInterval));
          results.push({
            merchant,
            avgAmount,
            avgInterval,
            lastDate: lastDate.toISOString(),
            nextExpectedDate: nextExpectedDate.toISOString()
          });
        }
      });

      return results;
    } catch (error) {
      return [];
    }
  }

  predictNextMonth(): Prediction {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

      const thisMonthTotal = this.expenses
        .filter((expense) => expense.date >= startOfMonth)
        .reduce((sum, expense) => sum + Number(expense.amount), 0);

      const daysElapsed = now.getDate();
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const projected = (thisMonthTotal / daysElapsed) * daysInMonth;

      const lastMonthTotal = this.expenses
        .filter((expense) => expense.date >= lastMonthStart && expense.date <= lastMonthEnd)
        .reduce((sum, expense) => sum + Number(expense.amount), 0);

      const trend = projected > lastMonthTotal * 1.05 ? "up" : projected < lastMonthTotal * 0.95 ? "down" : "flat";

      return {
        projected,
        lastMonthTotal,
        dailyRate: thisMonthTotal / daysElapsed,
        trend
      };
    } catch (error) {
      return { projected: 0, lastMonthTotal: 0, dailyRate: 0, trend: "flat" };
    }
  }

  calcHealthScore(anomalies: Anomaly[], burnRates: BurnRate[], prediction: Prediction): HealthScore {
    try {
      let score = 100;
      const penalties: string[] = [];
      const bonuses: string[] = [];

      const overBudget = burnRates.filter((rate) => rate.burnRate > 1);
      if (overBudget.length > 0) {
        score -= Math.min(45, overBudget.length * 15);
        penalties.push("Budgets exceeding burn rate");
      }

      if (anomalies.length > 0) {
        score -= Math.min(24, anomalies.length * 8);
        penalties.push("Spending anomalies detected");
      } else {
        score += 3;
        bonuses.push("No anomalies detected");
      }

      if (burnRates.length === 0) {
        score -= 10;
        penalties.push("No budgets set");
      } else if (burnRates.length >= 3) {
        score += 5;
        bonuses.push("Multiple budgets tracked");
      }

      if (prediction.projected > prediction.lastMonthTotal * 1.2) {
        score -= 8;
        penalties.push("Spending increased vs last month");
      } else if (prediction.projected < prediction.lastMonthTotal) {
        score += 5;
        bonuses.push("Spending decreased vs last month");
      }

      score = Math.max(0, Math.min(100, score));
      const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 40 ? "D" : "F";

      return { score, grade, penalties, bonuses };
    } catch (error) {
      return { score: 0, grade: "F", penalties: ["Health score failed"], bonuses: [] };
    }
  }
}
