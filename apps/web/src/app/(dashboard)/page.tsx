"use client";

import React from "react";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useInsights } from "@/hooks/useInsights";
import { useExpenses } from "@/hooks/useExpenses";
import { SummaryCards } from "@/components/analytics/SummaryCards";
import { SpendingTrendChart } from "@/components/analytics/SpendingTrendChart";
import { HealthScore } from "@/components/insights/HealthScore";
import { InsightCard } from "@/components/insights/InsightCard";
import { ExpenseList } from "@/components/expenses/ExpenseList";

const startOfMonth = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
};

const today = () => new Date().toISOString().split("T")[0];

export default function DashboardPage() {
  const { summary, monthly } = useAnalytics(startOfMonth(), today());
  const { insights } = useInsights();
  const { items } = useExpenses({});

  const summaryData = (summary.data?.success ? (summary.data.data as any) : null) as any;
  const monthlyData = (monthly.data?.success ? (monthly.data.data as any[]) : []) as any[];
  const healthScore = summaryData?.healthScore ?? 76;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Good day</h2>
        <p className="text-sm text-slate-500">{new Date().toDateString()}</p>
      </div>

      <SummaryCards
        totalSpend={summaryData?.totalSpend ?? 0}
        avgDaily={summaryData?.avgDaily ?? 0}
        topCategory={summaryData?.topCategory}
        healthScore={healthScore}
      />

      <HealthScore score={healthScore} grade={healthScore >= 90 ? "A" : healthScore >= 75 ? "B" : "C"} />

      <SpendingTrendChart data={monthlyData} />

      <div>
        <h3 className="mb-3 text-sm font-semibold text-slate-600">Recent expenses</h3>
        <ExpenseList items={items.slice(0, 5)} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {((insights.data?.success ? (insights.data.data as any[]) : []) as any[]).slice(0, 3).map((insight: any) => (
          <InsightCard key={insight.id} title={insight.title} body={insight.body} />
        ))}
      </div>
    </div>
  );
}
