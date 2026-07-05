"use client";

import React, { useMemo, useState } from "react";
import { ExpenseFilters } from "@/components/expenses/ExpenseFilters";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { QuickAdd } from "@/components/expenses/QuickAdd";
import { useExpenses } from "@/hooks/useExpenses";
import { useCategories } from "@/hooks/useCategories";

export default function ExpensesPage() {
  const [filters, setFilters] = useState({ from: "", to: "", search: "" });
  const { items, setSize, hasMore } = useExpenses(filters);
  const { categories } = useCategories();
  const categoryItems = (categories.data?.success ? (categories.data.data as any[]) : []) as any[];

  const categoriesMemo = useMemo(
    () => categoryItems.map((category: any) => ({ id: category.id, name: category.name, color: category.color })),
    [categoryItems]
  );

  return (
    <div className="space-y-6">
      <ExpenseFilters from={filters.from} to={filters.to} search={filters.search} onChange={setFilters} />
      <ExpenseList items={items} />
      {hasMore && (
        <button className="w-full rounded-lg border border-slate-200 py-2 text-sm" onClick={() => setSize((size) => size + 1)}>
          Load more
        </button>
      )}
      <QuickAdd categories={categoriesMemo} onSaved={() => {}} />
    </div>
  );
}
