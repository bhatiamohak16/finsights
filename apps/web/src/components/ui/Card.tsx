import React from "react";
import clsx from "clsx";

export const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  try {
    return <div className={clsx("rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900", className)}>{children}</div>;
  } catch (error) {
    return <div className={className}>{children}</div>;
  }
};

export const CardHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-3 flex items-center justify-between">{children}</div>
);

export const CardBody = ({ children }: { children: React.ReactNode }) => <div>{children}</div>;

export const CardFooter = ({ children }: { children: React.ReactNode }) => <div className="mt-4">{children}</div>;
