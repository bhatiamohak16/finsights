"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { Input } from "@/components/ui/Input";
import { apiClient } from "@/lib/api";

interface ExpenseFormProps {
  categories: Array<{ id: string; name: string; color: string }>;
  onSaved: () => void;
}

export const ExpenseForm = ({ categories, onSaved }: ExpenseFormProps) => {
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [merchant, setMerchant] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const save = async () => {
    try {
      await apiClient.post("/expenses", {
        amount: Number(amount),
        categoryId,
        merchant,
        date,
        source: "MANUAL"
      });
      setAmount("");
      setMerchant("");
      onSaved();
    } catch (error) {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      <CurrencyInput label="Amount" value={amount} onChange={setAmount} />
      <div className="grid grid-cols-3 gap-2">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setCategoryId(category.id)}
            className={`rounded-lg border px-3 py-2 text-xs ${categoryId === category.id ? "border-primary bg-indigo-50" : "border-slate-200"}`}
          >
            {category.name}
          </button>
        ))}
      </div>
      <Input label="Merchant" value={merchant} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMerchant(e.target.value)} />
      <Input label="Date" type="date" value={date} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDate(e.target.value)} />
      <Button onClick={save} className="w-full">
        Save
      </Button>
    </div>
  );
};
