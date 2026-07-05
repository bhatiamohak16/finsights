"use client";

import { Card } from "@/components/ui/Card";

export const InsightCard = ({ title, body }: { title: string; body: string }) => {
  try {
    return (
      <Card>
        <h4 className="text-sm font-semibold text-slate-700">{title}</h4>
        <p className="mt-2 text-sm text-slate-500">{body}</p>
      </Card>
    );
  } catch (error) {
    return null;
  }
};
