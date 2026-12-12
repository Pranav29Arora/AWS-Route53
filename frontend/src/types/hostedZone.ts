export type ZoneType = "PUBLIC" | "PRIVATE";

export interface HostedZone {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  zone_type: ZoneType;
  caller_reference: string;
  vpc_id: string | null;
  vpc_region: string | null;
  name_servers: string[];
  record_count: number;
  created_at: string;
  updated_at: string;
}

export interface CreateHostedZonePayload {
  name: string;
  zone_type: ZoneType;
  description?: string | null;
  vpc_id?: string | null;
  vpc_region?: string | null;
}
