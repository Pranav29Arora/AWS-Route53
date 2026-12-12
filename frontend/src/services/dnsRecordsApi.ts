import { apiFetch } from "@/services/apiClient";
import type { PaginatedResponse } from "@/types/api";
import type {
  CreateDnsRecordPayload,
  DnsRecord,
  RecordType,
  RoutingPolicy,
  UpdateDnsRecordPayload,
} from "@/types/dnsRecord";

export type DnsRecordSortField =
  | "name"
  | "record_type"
  | "ttl"
  | "routing_policy"
  | "created_at"
  | "updated_at";

export interface ListDnsRecordsParams {
  search?: string;
  record_type?: RecordType | "";
  routing_policy?: RoutingPolicy | "";
  sort_by?: DnsRecordSortField;
  sort_order?: "asc" | "desc";
  page?: number;
  page_size?: number;
}

export async function listDnsRecords(
  zoneId: string,
  params: ListDnsRecordsParams = {}
): Promise<PaginatedResponse<DnsRecord>> {
  const query = new URLSearchParams();
  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }
  if (params.record_type) {
    query.set("record_type", params.record_type);
  }
  if (params.routing_policy) {
    query.set("routing_policy", params.routing_policy);
  }
  if (params.sort_by) {
    query.set("sort_by", params.sort_by);
  }
  if (params.sort_order) {
    query.set("sort_order", params.sort_order);
  }
  query.set("page", String(params.page ?? 1));
  query.set("page_size", String(params.page_size ?? 25));

  return apiFetch<PaginatedResponse<DnsRecord>>(
    `/hosted-zones/${encodeURIComponent(zoneId)}/records?${query.toString()}`
  );
}

export async function createDnsRecord(
  zoneId: string,
  payload: CreateDnsRecordPayload
): Promise<DnsRecord> {
  return apiFetch<DnsRecord>(
    `/hosted-zones/${encodeURIComponent(zoneId)}/records`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function batchCreateDnsRecords(
  zoneId: string,
  records: CreateDnsRecordPayload[]
): Promise<DnsRecord[]> {
  return apiFetch<DnsRecord[]>(
    `/hosted-zones/${encodeURIComponent(zoneId)}/records/batch`,
    {
      method: "POST",
      body: JSON.stringify({ records }),
    }
  );
}

export async function updateDnsRecord(
  zoneId: string,
  recordId: string,
  payload: UpdateDnsRecordPayload
): Promise<DnsRecord> {
  return apiFetch<DnsRecord>(
    `/hosted-zones/${encodeURIComponent(zoneId)}/records/${encodeURIComponent(recordId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteDnsRecord(
  zoneId: string,
  recordId: string
): Promise<void> {
  return apiFetch<void>(
    `/hosted-zones/${encodeURIComponent(zoneId)}/records/${encodeURIComponent(recordId)}`,
    { method: "DELETE" }
  );
}

export async function bulkDeleteDnsRecords(
  zoneId: string,
  recordIds: string[]
): Promise<{ deleted_count: number }> {
  return apiFetch<{ deleted_count: number }>(
    `/hosted-zones/${encodeURIComponent(zoneId)}/records/bulk-delete`,
    {
      method: "POST",
      body: JSON.stringify({ record_ids: recordIds }),
    }
  );
}
