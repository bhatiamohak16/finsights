export type ExpenseSource = "MANUAL" | "VOICE" | "CHAT";

export interface Expense {
  id: string;
  userId: string;
  amount: string;
  currency: string;
  categoryId: string;
  merchant?: string | null;
  note?: string | null;
  date: string;
  source: ExpenseSource;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface ExpenseSummaryByCategory {
  categoryId: string;
  total: string;
  count: number;
}

export interface DailyTotal {
  date: string;
  total: string;
}

export interface MonthlyTotal {
  month: string;
  total: string;
  expenseCount: number;
}
