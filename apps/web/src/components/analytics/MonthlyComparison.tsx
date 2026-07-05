"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/Card";

export const MonthlyComparison = ({ data }: { data: Array<{ month: string; total: number }> }) => {
  try {
    return (
      <Card>
        <h3 className="mb-4 text-sm font-semibold text-slate-600">Monthly comparison</h3>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#6366F1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    );
  } catch (error) {
    return null;
  }
};
