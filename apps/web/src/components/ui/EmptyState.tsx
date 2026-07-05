import React from "react";
import { Button } from "@/components/ui/Button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
}

export const EmptyState = ({ icon, title, description, ctaLabel, onCtaClick }: EmptyStateProps) => {
  try {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
        {icon}
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
        {ctaLabel && onCtaClick && (
          <Button variant="primary" onClick={onCtaClick}>
            {ctaLabel}
          </Button>
        )}
      </div>
    );
  } catch (error) {
    return null;
  }
};
