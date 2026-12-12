"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { HOSTED_ZONES_QUERY_KEY } from "@/hooks/useHostedZones";
import type { ApiClientError } from "@/services/apiClient";
import {
  batchCreateDnsRecords,
  bulkDeleteDnsRecords,
  createDnsRecord,
  deleteDnsRecord,
  listDnsRecords,
  updateDnsRecord,
  type ListDnsRecordsParams,
} from "@/services/dnsRecordsApi";
import type {
  CreateDnsRecordPayload,
  DnsRecord,
  UpdateDnsRecordPayload,
} from "@/types/dnsRecord";

export const DNS_RECORDS_QUERY_KEY = ["dns-records"] as const;

export function useDnsRecordsList(zoneId: string, params: ListDnsRecordsParams) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: [...DNS_RECORDS_QUERY_KEY, zoneId, params],
    queryFn: () => listDnsRecords(zoneId, params),
    enabled: isAuthenticated && Boolean(zoneId),
    placeholderData: (prev) => prev,
  });
}

export function useBatchCreateDnsRecords(zoneId: string) {
  const queryClient = useQueryClient();

  return useMutation<DnsRecord[], ApiClientError, CreateDnsRecordPayload[]>({
    mutationFn: (records) => batchCreateDnsRecords(zoneId, records),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...DNS_RECORDS_QUERY_KEY, zoneId],
        }),
        queryClient.invalidateQueries({ queryKey: HOSTED_ZONES_QUERY_KEY }),
      ]);
    },
  });
}

export function useCreateDnsRecord(zoneId: string) {
  const queryClient = useQueryClient();

  return useMutation<DnsRecord, ApiClientError, CreateDnsRecordPayload>({
    mutationFn: (payload) => createDnsRecord(zoneId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...DNS_RECORDS_QUERY_KEY, zoneId],
        }),
        queryClient.invalidateQueries({ queryKey: HOSTED_ZONES_QUERY_KEY }),
      ]);
    },
  });
}

export function useUpdateDnsRecord(zoneId: string) {
  const queryClient = useQueryClient();

  return useMutation<
    DnsRecord,
    ApiClientError,
    { recordId: string; payload: UpdateDnsRecordPayload }
  >({
    mutationFn: ({ recordId, payload }) =>
      updateDnsRecord(zoneId, recordId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...DNS_RECORDS_QUERY_KEY, zoneId],
        }),
        queryClient.invalidateQueries({ queryKey: HOSTED_ZONES_QUERY_KEY }),
      ]);
    },
  });
}

export function useDeleteDnsRecord(zoneId: string) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiClientError, string>({
    mutationFn: (recordId) => deleteDnsRecord(zoneId, recordId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...DNS_RECORDS_QUERY_KEY, zoneId],
        }),
        queryClient.invalidateQueries({ queryKey: HOSTED_ZONES_QUERY_KEY }),
      ]);
    },
  });
}

export function useBulkDeleteDnsRecords(zoneId: string) {
  const queryClient = useQueryClient();

  return useMutation<{ deleted_count: number }, ApiClientError, string[]>({
    mutationFn: (recordIds) => bulkDeleteDnsRecords(zoneId, recordIds),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...DNS_RECORDS_QUERY_KEY, zoneId],
        }),
        queryClient.invalidateQueries({ queryKey: HOSTED_ZONES_QUERY_KEY }),
      ]);
    },
  });
}
