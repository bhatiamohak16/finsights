"use client";

import React from "react";

export const HealthScore = ({ score, grade }: { score: number; grade: string }) => {
  try {
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.min(100, Math.max(0, score));
    const offset = circumference - (progress / 100) * circumference;

    return (
      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <svg width="140" height="140">
          <circle cx="70" cy="70" r={radius} stroke="#E2E8F0" strokeWidth="10" fill="none" />
          <circle
            cx="70"
            cy="70"
            r={radius}
            stroke="#6366F1"
            strokeWidth="10"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
          <text x="70" y="75" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#1E293B">
            {score}
          </text>
        </svg>
        <div>
          <p className="text-sm text-slate-500">Health Score</p>
          <p className="text-2xl font-semibold">{grade}</p>
        </div>
      </div>
    );
  } catch (error) {
    return null;
  }
};
