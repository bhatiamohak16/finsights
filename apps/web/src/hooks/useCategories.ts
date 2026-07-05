"use client";

import useSWR from "swr";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

export const useCategories = () => {
  const categories = useSWR(queryKeys.categories, async () => apiClient.get("/categories"));
  return { categories };
};
