"use client";

import React from "react";
import { useBudgets } from "@/hooks/useBudgets";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatCurrencyINR } from "@finsight/shared";

export default function BudgetsPage() {
  const { budgets } = useBudgets();
  const items = (budgets.data?.success ? (budgets.data.data as any[]) : []) as any[];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((budget: any) => (
        <Card key={budget.id}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">{budget.category?.name ?? "Category"}</p>
              <p className="text-lg font-semibold">{formatCurrencyINR(budget.amount)}</p>
            </div>
            <Button variant="ghost">Edit</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
