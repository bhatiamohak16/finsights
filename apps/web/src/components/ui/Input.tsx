"use client";

import React, { forwardRef } from "react";
import clsx from "clsx";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, leftIcon, rightIcon, className, ...props }, ref) => {
    try {
      return (
        <div className="w-full">
          {label && <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</label>}
          <div
            className={clsx(
              "flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus-within:border-primary dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100",
              error && "border-rose-500",
              className
            )}
          >
            {leftIcon}
            <input ref={ref} className="w-full bg-transparent outline-none" {...props} />
            {rightIcon}
          </div>
          {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
        </div>
      );
    } catch (error) {
      return <input ref={ref} className={className} {...props} />;
    }
  }
);

Input.displayName = "Input";
