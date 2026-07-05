"use client";

import { Card } from "@/components/ui/Card";
import { formatCurrencyINR } from "@finsight/shared";

interface SummaryCardsProps {
  totalSpend: number;
  avgDaily: number;
  topCategory?: { name: string } | null;
  healthScore?: number;
}

export const SummaryCards = ({ totalSpend, avgDaily, topCategory, healthScore }: SummaryCardsProps) => {
  try {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-slate-500">Total this month</p>
          <p className="text-2xl font-semibold">{formatCurrencyINR(totalSpend)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Daily average</p>
          <p className="text-2xl font-semibold">{formatCurrencyINR(avgDaily)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Top category</p>
          <p className="text-2xl font-semibold">{topCategory?.name ?? "-"}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Health score</p>
          <p className="text-2xl font-semibold">{healthScore ?? 0}</p>
        </Card>
      </div>
    );
  } catch (error) {
    return null;
  }
};
