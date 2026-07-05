"use client";

import React, { useState } from "react";
import { useAnalytics } from "@/hooks/useAnalytics";
import { CategoryBreakdown } from "@/components/analytics/CategoryBreakdown";
import { BudgetProgress } from "@/components/analytics/BudgetProgress";
import { DailyHeatmap } from "@/components/analytics/DailyHeatmap";
import { MonthlyComparison } from "@/components/analytics/MonthlyComparison";

const getRange = (monthOffset: number) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() - monthOffset + 1, 0);
  return { from: start.toISOString().split("T")[0], to: end.toISOString().split("T")[0] };
};

export default function AnalyticsPage() {
  const [monthOffset, setMonthOffset] = useState(0);
  const { from, to } = getRange(monthOffset);
  const { byCategory, daily, monthly } = useAnalytics(from, to);

  const categoryData = (byCategory.data?.success ? (byCategory.data.data as any[]) : []) as any[];
  const dailyData = (daily.data?.success ? (daily.data.data as any[]) : []) as any[];
  const monthlyData = (monthly.data?.success ? (monthly.data.data as any[]) : []) as any[];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button className="text-sm" onClick={() => setMonthOffset((prev) => prev + 1)}>Previous</button>
        <button className="text-sm" onClick={() => setMonthOffset(0)}>Current</button>
      </div>
      <CategoryBreakdown data={categoryData.map((item: any) => ({ name: item.name, total: item.total, color: item.color }))} />
      <BudgetProgress items={categoryData.filter((item: any) => item.budget).map((item: any) => ({ name: item.name, spent: item.total, budget: item.budget, burnRate: item.burnRate }))} />
      <DailyHeatmap data={dailyData} />
      <MonthlyComparison data={monthlyData} />
    </div>
  );
}
