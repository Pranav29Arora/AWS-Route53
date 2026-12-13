import { apiFetch } from "@/services/apiClient";
import type { PaginatedResponse } from "@/types/api";
import type {
  CreateHostedZonePayload,
  HostedZone,
  ZoneType,
} from "@/types/hostedZone";

export type HostedZoneSortField =
  | "name"
  | "zone_type"
  | "record_count"
  | "created_at"
  | "updated_at";

export interface ListHostedZonesParams {
  search?: string;
  zone_type?: ZoneType | "";
  sort_by?: HostedZoneSortField;
  sort_order?: "asc" | "desc";
  page?: number;
  page_size?: number;
}

export interface UpdateHostedZonePayload {
  description: string | null;
}

export async function listHostedZones(
  params: ListHostedZonesParams = {}
): Promise<PaginatedResponse<HostedZone>> {
  const query = new URLSearchParams();
  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }
  if (params.zone_type) {
    query.set("zone_type", params.zone_type);
  }
  if (params.sort_by) {
    query.set("sort_by", params.sort_by);
  }
  if (params.sort_order) {
    query.set("sort_order", params.sort_order);
  }
  query.set("page", String(params.page ?? 1));
  query.set("page_size", String(params.page_size ?? 25));

  return apiFetch<PaginatedResponse<HostedZone>>(
    `/hosted-zones?${query.toString()}`
  );
}

export async function getHostedZone(zoneId: string): Promise<HostedZone> {
  return apiFetch<HostedZone>(
    `/hosted-zones/${encodeURIComponent(zoneId)}`
  );
}

export async function createHostedZone(
  payload: CreateHostedZonePayload
): Promise<HostedZone> {
  return apiFetch<HostedZone>("/hosted-zones", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateHostedZone(
  zoneId: string,
  payload: UpdateHostedZonePayload
): Promise<HostedZone> {
  return apiFetch<HostedZone>(
    `/hosted-zones/${encodeURIComponent(zoneId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteHostedZone(zoneId: string): Promise<void> {
  return apiFetch<void>(`/hosted-zones/${encodeURIComponent(zoneId)}`, {
    method: "DELETE",
  });
}

export interface HostedZoneJsonExport {
  format: string;
  exported_at: string;
  hosted_zone: HostedZone;
  records: Array<{
    id: string;
    name: string;
    record_type: string;
    values: string[];
    ttl: number | null;
    routing_policy: string;
    is_alias: boolean;
    alias_target: Record<string, unknown> | null;
    set_identifier: string | null;
    health_check_id: string | null;
    routing_config: Record<string, unknown> | null;
    is_system_record: boolean;
    created_at: string;
    updated_at: string;
  }>;
}

export interface BindExportResponse {
  filename: string;
  content: string;
  warnings: string[];
  exported_record_count: number;
  skipped_alias_count: number;
}

export interface BindImportPreviewRecord {
  name: string;
  record_type: string;
  values: string[];
  ttl: number;
}

export interface BindImportResponse {
  valid: boolean;
  dry_run: boolean;
  imported_count: number;
  preview_records: BindImportPreviewRecord[];
  warnings: string[];
  errors: string[];
}

export async function exportHostedZoneJson(
  zoneId: string,
  recordIds?: string[]
): Promise<HostedZoneJsonExport> {
  const query = new URLSearchParams();
  if (recordIds && recordIds.length > 0) {
    query.set("record_ids", recordIds.join(","));
  }
  const qs = query.toString();
  return apiFetch<HostedZoneJsonExport>(
    `/hosted-zones/${encodeURIComponent(zoneId)}/export/json${qs ? `?${qs}` : ""}`
  );
}

export async function exportHostedZoneBind(
  zoneId: string,
  recordIds?: string[]
): Promise<BindExportResponse> {
  const query = new URLSearchParams();
  if (recordIds && recordIds.length > 0) {
    query.set("record_ids", recordIds.join(","));
  }
  const qs = query.toString();
  return apiFetch<BindExportResponse>(
    `/hosted-zones/${encodeURIComponent(zoneId)}/export/bind${qs ? `?${qs}` : ""}`
  );
}

export async function importHostedZoneBind(
  zoneId: string,
  payload: { zone_file_text: string; dry_run: boolean }
): Promise<BindImportResponse> {
  return apiFetch<BindImportResponse>(
    `/hosted-zones/${encodeURIComponent(zoneId)}/import/bind`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}
