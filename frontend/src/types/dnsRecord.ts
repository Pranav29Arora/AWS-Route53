export type RecordType =
  | "A"
  | "AAAA"
  | "CNAME"
  | "TXT"
  | "MX"
  | "NS"
  | "PTR"
  | "SRV"
  | "CAA"
  | "SOA";

export type UserCreatableRecordType = Exclude<RecordType, "SOA">;

export type RoutingPolicy =
  | "SIMPLE"
  | "WEIGHTED"
  | "LATENCY"
  | "FAILOVER"
  | "GEOLOCATION"
  | "IP_BASED"
  | "MULTIVALUE";

export interface AliasTarget {
  hosted_zone_id: string;
  dns_name: string;
  evaluate_target_health: boolean;
}

export interface DnsRecord {
  id: string;
  hosted_zone_id: string;
  name: string;
  record_type: RecordType;
  values: string[];
  ttl: number | null;
  routing_policy: RoutingPolicy;
  is_alias: boolean;
  alias_target: AliasTarget | null;
  set_identifier: string | null;
  health_check_id: string | null;
  routing_config: Record<string, unknown> | null;
  is_system_record: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateDnsRecordPayload {
  name: string;
  record_type: RecordType;
  values: string[];
  ttl: number | null;
  routing_policy: RoutingPolicy;
  is_alias: boolean;
  alias_target: AliasTarget | null;
  set_identifier: string | null;
  health_check_id?: string | null;
  routing_config?: Record<string, unknown> | null;
}

export interface UpdateDnsRecordPayload {
  name?: string;
  record_type?: RecordType;
  values?: string[];
  ttl?: number | null;
  routing_policy?: RoutingPolicy;
  is_alias?: boolean;
  alias_target?: AliasTarget | null;
  set_identifier?: string | null;
  health_check_id?: string | null;
  routing_config?: Record<string, unknown> | null;
}
