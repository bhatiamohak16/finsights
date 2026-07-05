"use client";

import { Card } from "@/components/ui/Card";
import { formatCurrencyINR } from "@finsight/shared";

export const BudgetProgress = ({ items }: { items: Array<{ name: string; spent: number; budget: number; burnRate: number }> }) => {
  try {
    return (
      <Card>
        <h3 className="mb-4 text-sm font-semibold text-slate-600">Budget progress</h3>
        <div className="space-y-4">
          {items.map((item) => {
            const pct = item.budget > 0 ? Math.min(100, (item.spent / item.budget) * 100) : 0;
            const color = pct > 85 ? "bg-rose-500" : pct > 60 ? "bg-amber-400" : "bg-emerald-500";
            return (
              <div key={item.name}>
                <div className="flex items-center justify-between text-sm">
                  <span>{item.name}</span>
                  <span>{formatCurrencyINR(item.spent)} / {formatCurrencyINR(item.budget)}</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-200">
                  <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    );
  } catch (error) {
    return null;
  }
};
