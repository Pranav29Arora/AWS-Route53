"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import {
  createHostedZone,
  deleteHostedZone,
  getHostedZone,
  importHostedZoneBind,
  listHostedZones,
  updateHostedZone,
  type BindImportResponse,
  type ListHostedZonesParams,
  type UpdateHostedZonePayload,
} from "@/services/hostedZonesApi";
import type { ApiClientError } from "@/services/apiClient";
import type { CreateHostedZonePayload, HostedZone } from "@/types/hostedZone";

export const HOSTED_ZONES_QUERY_KEY = ["hosted-zones"] as const;

export function useHostedZonesList(params: ListHostedZonesParams) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: [...HOSTED_ZONES_QUERY_KEY, "list", params],
    queryFn: () => listHostedZones(params),
    enabled: isAuthenticated,
    placeholderData: (prev) => prev,
  });
}

export function useHostedZoneDetail(zoneId: string) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: [...HOSTED_ZONES_QUERY_KEY, "detail", zoneId],
    queryFn: () => getHostedZone(zoneId),
    enabled: isAuthenticated && Boolean(zoneId),
    retry: (failureCount, error) => {
      if (
        error &&
        typeof error === "object" &&
        "status" in error &&
        (error as { status: number }).status === 404
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useCreateHostedZone() {
  const queryClient = useQueryClient();

  return useMutation<HostedZone, ApiClientError, CreateHostedZonePayload>({
    mutationFn: createHostedZone,
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({
        queryKey: [...HOSTED_ZONES_QUERY_KEY, "list"],
      });
      queryClient.setQueryData(
        [...HOSTED_ZONES_QUERY_KEY, "detail", created.id],
        created
      );
    },
  });
}

export function useUpdateHostedZone() {
  const queryClient = useQueryClient();

  return useMutation<
    HostedZone,
    ApiClientError,
    { zoneId: string; payload: UpdateHostedZonePayload }
  >({
    mutationFn: ({ zoneId, payload }) => updateHostedZone(zoneId, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(
        [...HOSTED_ZONES_QUERY_KEY, "detail", updated.id],
        updated
      );
      await queryClient.invalidateQueries({
        queryKey: [...HOSTED_ZONES_QUERY_KEY, "list"],
      });
    },
  });
}

export function useDeleteHostedZone() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiClientError, string>({
    mutationFn: (zoneId) => deleteHostedZone(zoneId),
    onSuccess: async (_res, zoneId) => {
      await queryClient.cancelQueries({
        queryKey: [...HOSTED_ZONES_QUERY_KEY, "detail", zoneId],
      });
      await queryClient.cancelQueries({
        queryKey: ["dns-records", zoneId],
      });
      await queryClient.invalidateQueries({
        queryKey: [...HOSTED_ZONES_QUERY_KEY, "list"],
      });
    },
  });
}

export function useImportBindZone(zoneId: string) {
  const queryClient = useQueryClient();

  return useMutation<
    BindImportResponse,
    ApiClientError,
    { zone_file_text: string; dry_run: boolean }
  >({
    mutationFn: (payload) => importHostedZoneBind(zoneId, payload),
    onSuccess: async (data) => {
      if (!data.dry_run && data.imported_count > 0) {
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: ["dns-records", zoneId],
          }),
          queryClient.invalidateQueries({
            queryKey: [...HOSTED_ZONES_QUERY_KEY, "detail", zoneId],
          }),
          queryClient.invalidateQueries({
            queryKey: [...HOSTED_ZONES_QUERY_KEY, "list"],
          }),
        ]);
      }
    },
  });
}
