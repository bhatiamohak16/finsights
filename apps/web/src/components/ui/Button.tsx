"use client";

import React from "react";
import clsx from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-3 text-base"
};

const variantClasses = {
  primary: "bg-primary text-white hover:bg-indigo-500",
  secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
  danger: "bg-rose-500 text-white hover:bg-rose-600"
};

export const Button = ({ variant = "primary", size = "md", className, ...props }: ButtonProps) => {
  try {
    return (
      <button
        className={clsx(
          "rounded-lg font-medium transition-colors disabled:opacity-60",
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...props}
      />
    );
  } catch (error) {
    return <button className="rounded-lg px-4 py-2" {...props} />;
  }
};
