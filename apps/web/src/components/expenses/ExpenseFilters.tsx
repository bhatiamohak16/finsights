"use client";

import React from "react";
import { Input } from "@/components/ui/Input";

interface ExpenseFiltersProps {
  from: string;
  to: string;
  search: string;
  onChange: (value: { from: string; to: string; search: string }) => void;
}

export const ExpenseFilters = ({ from, to, search, onChange }: ExpenseFiltersProps) => {
  try {
    return (
      <div className="sticky top-0 z-20 bg-slate-50 py-4 dark:bg-slate-950">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input label="From" type="date" value={from} onChange={(e) => onChange({ from: e.target.value, to, search })} />
          <Input label="To" type="date" value={to} onChange={(e) => onChange({ from, to: e.target.value, search })} />
          <Input label="Search" placeholder="Merchant or note" value={search} onChange={(e) => onChange({ from, to, search: e.target.value })} />
        </div>
      </div>
    );
  } catch (error) {
    return null;
  }
};
