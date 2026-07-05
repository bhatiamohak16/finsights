"use client";

import React from "react";
import { formatCurrencyINR, toRelativeDate } from "@finsight/shared";

interface ExpenseItem {
  id: string;
  amount: number;
  merchant?: string | null;
  note?: string | null;
  date: string;
  category?: { name: string; color: string };
}

export const ExpenseList = ({ items }: { items: ExpenseItem[] }) => {
  try {
    return (
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.category?.color ?? "#CBD5F5" }} />
              <div>
                <p className="text-sm font-medium">{item.merchant ?? "Unknown"}</p>
                <p className="text-xs text-slate-500">{toRelativeDate(new Date(item.date))}</p>
              </div>
            </div>
            <p className="text-sm font-semibold">{formatCurrencyINR(item.amount)}</p>
          </div>
        ))}
      </div>
    );
  } catch (error) {
    return null;
  }
};
