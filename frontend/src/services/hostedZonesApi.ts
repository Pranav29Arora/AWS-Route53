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
