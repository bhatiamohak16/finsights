"use client";

import React from "react";
import { Input } from "@/components/ui/Input";

interface CurrencyInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

export const CurrencyInput = ({ value, onChange, label }: CurrencyInputProps) => {
  try {
    return (
      <Input
        label={label}
        value={value}
        onChange={(event) => {
          const digits = event.target.value.replace(/[^0-9.]/g, "");
          onChange(digits);
        }}
        leftIcon={<span className="text-slate-400">₹</span>}
        placeholder="0"
      />
    );
  } catch (error) {
    return null;
  }
};
