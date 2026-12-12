"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/services/apiClient";
import type { HealthResponse } from "@/types/api";

export function useHealthCheck() {
  return useQuery({
    queryKey: ["health"],
    queryFn: () => apiFetch<HealthResponse>("/health"),
    staleTime: 15_000,
  });
}
