"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/Card";

export const CategoryBreakdown = ({ data }: { data: Array<{ name: string; total: number; color: string }> }) => {
  try {
    return (
      <Card>
        <h3 className="mb-4 text-sm font-semibold text-slate-600">Category breakdown</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="total" nameKey="name" innerRadius={60} outerRadius={90}>
                {data.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>
    );
  } catch (error) {
    return null;
  }
};
