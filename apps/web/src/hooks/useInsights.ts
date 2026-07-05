"use client";

import useSWR from "swr";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

export const useInsights = () => {
  const insights = useSWR(queryKeys.insights, async () => apiClient.get("/insights"));
  return { insights };
};
