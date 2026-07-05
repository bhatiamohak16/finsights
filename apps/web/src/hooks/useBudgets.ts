"use client";

import useSWR from "swr";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

export const useBudgets = () => {
  const budgets = useSWR(queryKeys.budgets, async () => apiClient.get("/budgets"));
  const status = useSWR(queryKeys.budgetStatus, async () => apiClient.get("/budgets/status"));
  return { budgets, status };
};
