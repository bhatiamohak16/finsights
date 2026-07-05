"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/Card";

export const SpendingTrendChart = ({ data }: { data: Array<{ month: string; total: number }> }) => {
  try {
    return (
      <Card>
        <h3 className="mb-4 text-sm font-semibold text-slate-600">Spending trend</h3>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#6366F1" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    );
  } catch (error) {
    return null;
  }
};
