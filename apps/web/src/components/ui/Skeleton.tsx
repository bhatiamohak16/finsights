import React from "react";
import clsx from "clsx";

export const Skeleton = ({ width = "100%", height = "1rem", className }: { width?: string | number; height?: string | number; className?: string }) => {
  try {
    return (
      <div
        className={clsx("animate-pulse rounded bg-slate-200 dark:bg-slate-800", className)}
        style={{ width, height }}
      />
    );
  } catch (error) {
    return <div style={{ width, height }} />;
  }
};
