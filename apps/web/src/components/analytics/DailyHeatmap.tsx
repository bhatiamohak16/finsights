"use client";

import { Card } from "@/components/ui/Card";

export const DailyHeatmap = ({ data }: { data: Array<{ date: string; total: number }> }) => {
  try {
    const max = Math.max(1, ...data.map((d) => d.total));
    return (
      <Card>
        <h3 className="mb-4 text-sm font-semibold text-slate-600">Daily heatmap</h3>
        <div className="grid grid-cols-7 gap-2">
          {data.map((day) => {
            const intensity = Math.round((day.total / max) * 100);
            return (
              <div
                key={day.date}
                title={`${day.date}: ₹${day.total}`}
                className="h-8 w-full rounded"
                style={{ backgroundColor: `rgba(99,102,241,${Math.max(0.1, intensity / 100)})` }}
              />
            );
          })}
        </div>
      </Card>
    );
  } catch (error) {
    return null;
  }
};
