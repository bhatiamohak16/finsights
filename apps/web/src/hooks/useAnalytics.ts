"use client";

import useSWR from "swr";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

export const useAnalytics = (from: string, to: string) => {
  const summary = useSWR([queryKeys.analyticsSummary, from, to], async () => {
    return apiClient.get(`/analytics/summary?from=${from}&to=${to}`);
  });

  const byCategory = useSWR([queryKeys.analyticsCategory, from, to], async () => {
    return apiClient.get(`/analytics/by-category?from=${from}&to=${to}`);
  });

  const daily = useSWR([queryKeys.analyticsDaily, from, to], async () => {
    return apiClient.get(`/analytics/daily-trend?from=${from}&to=${to}`);
  });

  const monthly = useSWR([queryKeys.analyticsMonthly], async () => {
    return apiClient.get(`/analytics/monthly?months=6`);
  });

  return { summary, byCategory, daily, monthly };
};
