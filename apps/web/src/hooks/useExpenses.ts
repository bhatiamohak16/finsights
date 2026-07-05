"use client";

import useSWRInfinite from "swr/infinite";
import { apiClient } from "@/lib/api";

interface ExpenseListResponse {
  id: string;
  amount: number;
  categoryId: string;
  merchant?: string | null;
  note?: string | null;
  date: string;
  category?: { name: string; color: string; icon: string };
}

export const useExpenses = (filters: { from?: string; to?: string; categoryId?: string; search?: string }) => {
  const getKey = (pageIndex: number, previousPageData: any) => {
    if (previousPageData && !previousPageData.meta?.cursor) return null;
    const params = new URLSearchParams();
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    if (filters.categoryId) params.set("categoryId", filters.categoryId);
    if (filters.search) params.set("search", filters.search);
    if (pageIndex > 0 && previousPageData?.meta?.cursor) {
      params.set("cursor", previousPageData.meta.cursor);
    }
    return `/expenses?${params.toString()}`;
  };

  const { data, error, size, setSize, isValidating } = useSWRInfinite(getKey, async (key) => {
    const response = await apiClient.get<ExpenseListResponse[]>(key);
    return response;
  });

  const items = data?.flatMap((page) => (page.success ? page.data : [])) ?? [];
  const lastPage = data?.[data.length - 1];
  const cursor = lastPage && lastPage.success ? lastPage.meta?.cursor ?? null : null;

  return { items, error, size, setSize, isValidating, hasMore: Boolean(cursor) };
};
