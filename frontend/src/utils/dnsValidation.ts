import type { RecordType, RoutingPolicy } from "@/types/dnsRecord";

export interface RecordTypeMeta {
  type: RecordType;
  label: string;
  description: string;
  placeholder: string;
  supportsAlias: boolean;
  multiValue: boolean;
}

export const USER_RECORD_TYPE_META: RecordTypeMeta[] = [
  {
    type: "A",
    label: "A – Routes traffic to an IPv4 address and some AWS resources",
    description: "Enter one or more IPv4 addresses, one per line.",
    placeholder: "192.0.2.1\n192.0.2.2",
    supportsAlias: true,
    multiValue: true,
  },
  {
    type: "AAAA",
    label: "AAAA – Routes traffic to an IPv6 address and some AWS resources",
    description: "Enter one or more IPv6 addresses, one per line.",
    placeholder: "2001:db8::1",
    supportsAlias: true,
    multiValue: true,
  },
  {
    type: "CNAME",
    label: "CNAME – Routes traffic to another domain name and to some AWS resources",
    description:
      "Enter a single canonical domain name (not valid at the root zone apex).",
    placeholder: "target.example.com.",
    supportsAlias: true,
    multiValue: false,
  },
  {
    type: "TXT",
    label: "TXT – Used to verify email senders and application-specific values",
    description:
      'Enter one or more text values, one per line (e.g. "v=spf1 ~all").',
    placeholder: '"v=spf1 include:_spf.example.com ~all"',
    supportsAlias: false,
    multiValue: true,
  },
  {
    type: "MX",
    label: "MX – Specifies mail servers",
    description:
      "Enter priority and mail server hostname per line: <priority> <mail-server>.",
    placeholder: "10 mail1.example.com.\n20 mail2.example.com.",
    supportsAlias: false,
    multiValue: true,
  },
  {
    type: "NS",
    label: "NS – Name servers for the hosted zone",
    description: "Enter one or more name server hostnames, one per line.",
    placeholder: "ns1.example.net.",
    supportsAlias: false,
    multiValue: true,
  },
  {
    type: "PTR",
    label: "PTR – Maps an IP address to a domain name",
    description: "Enter one or more target hostnames, one per line.",
    placeholder: "host.example.com.",
    supportsAlias: false,
    multiValue: true,
  },
  {
    type: "SRV",
    label: "SRV – Server location for services",
    description:
      "Enter one per line: <priority> <weight> <port> <target-hostname>.",
    placeholder: "10 5 5060 sipserver.example.com.",
    supportsAlias: false,
    multiValue: true,
  },
  {
    type: "CAA",
    label: "CAA – Specifies which certificate authorities can issue certificates",
    description:
      'Enter one per line: <flags> <issue|issuewild|iodef> "<value>".',
    placeholder: '0 issue "amazon.com"',
    supportsAlias: false,
    multiValue: true,
  },
];

export const ROUTING_POLICY_OPTIONS: {
  value: RoutingPolicy;
  label: string;
  description: string;
}[] = [
  {
    value: "SIMPLE",
    label: "Simple routing",
    description: "Use for a single resource that performs a given function.",
  },
  {
    value: "WEIGHTED",
    label: "Weighted",
    description: "Route traffic to multiple resources in proportions you specify.",
  },
  {
    value: "LATENCY",
    label: "Latency",
    description: "Route traffic to the region that provides the best latency.",
  },
  {
    value: "FAILOVER",
    label: "Failover",
    description: "Configure active-passive failover using health checks.",
  },
  {
    value: "GEOLOCATION",
    label: "Geolocation",
    description: "Route traffic based on the geographic location of users.",
  },
  {
    value: "IP_BASED",
    label: "IP-based",
    description: "Route traffic based on the client IP address CIDR block.",
  },
  {
    value: "MULTIVALUE",
    label: "Multivalue answer",
    description: "Respond to DNS queries with up to 8 healthy records selected at random.",
  },
];

export const TTL_PRESET_OPTIONS = [
  { label: "60 seconds (1 min)", value: "60" },
  { label: "300 seconds (5 min)", value: "300" },
  { label: "900 seconds (15 min)", value: "900" },
  { label: "3600 seconds (1 hour)", value: "3600" },
  { label: "86400 seconds (1 day)", value: "86400" },
];

export const MOCK_HEALTH_CHECK_OPTIONS = [
  { label: "None", value: "" },
  { label: "hc-mock-primary-web (HTTP 200)", value: "hc-mock-primary-web" },
  { label: "hc-mock-api-east (HTTPS /health)", value: "hc-mock-api-east" },
  { label: "hc-mock-failover-tcp (TCP 443)", value: "hc-mock-failover-tcp" },
];

export const MOCK_ALIAS_TARGETS = [
  {
    label: "CloudFront distribution (Simulated)",
    value: "d111111abcdef8.cloudfront.net.",
    hostedZoneId: "Z2FDTNDATAQYW2",
  },
  {
    label: "Application Load Balancer us-east-1 (Simulated)",
    value: "dualstack.app-alb-123456.us-east-1.elb.amazonaws.com.",
    hostedZoneId: "Z35SXDOTRQ7X7K",
  },
  {
    label: "S3 static website endpoint us-east-1 (Simulated)",
    value: "s3-website-us-east-1.amazonaws.com.",
    hostedZoneId: "Z3AQBSTGFYJSTF",
  },
];

export function getRecordTypeMeta(type: RecordType): RecordTypeMeta {
  return (
    USER_RECORD_TYPE_META.find((m) => m.type === type) ?? {
      type,
      label: `${type} – System record`,
      description: "System-managed DNS record.",
      placeholder: "",
      supportsAlias: false,
      multiValue: false,
    }
  );
}

export function validateRecordNameClient(
  rawName: string,
  zoneName: string
): string | null {
  const zoneBare = zoneName.replace(/\.$/, "").toLowerCase();
  const cleaned = rawName.trim().toLowerCase();
  if (!cleaned || cleaned === "@" || cleaned === zoneBare || cleaned === `${zoneBare}.`) {
    return null;
  }
  const candidateBare = cleaned.endsWith(".") ? cleaned.slice(0, -1) : cleaned;
  let fqdnBare: string;
  if (candidateBare.endsWith(`.${zoneBare}`)) {
    fqdnBare = candidateBare;
  } else if (cleaned.endsWith(".")) {
    return `Record name "${rawName}" is outside hosted zone "${zoneName}".`;
  } else {
    fqdnBare = `${candidateBare}.${zoneBare}`;
  }
  if (fqdnBare.length > 253 || fqdnBare.includes("..")) {
    return `Record name "${rawName}" exceeds DNS length or syntax limits.`;
  }
  const labels = fqdnBare.split(".");
  const labelRe = /^(?:\*|[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?)$/;
  for (let i = 0; i < labels.length; i += 1) {
    if (labels[i] === "*" && i !== 0) {
      return "Wildcard '*' is only allowed as the leftmost label of a record name.";
    }
    if (!labelRe.test(labels[i])) {
      return `Invalid label "${labels[i]}" in record name "${rawName}".`;
    }
  }
  return null;
}

export function previewRecordFqdn(rawName: string, zoneName: string): string {
  const zoneBare = zoneName.replace(/\.$/, "").toLowerCase();
  const cleaned = rawName.trim().toLowerCase();
  if (!cleaned || cleaned === "@" || cleaned === zoneBare || cleaned === `${zoneBare}.`) {
    return `${zoneBare}.`;
  }
  const bare = cleaned.replace(/\.$/, "");
  if (bare.endsWith(`.${zoneBare}`)) {
    return `${bare}.`;
  }
  return `${bare}.${zoneBare}.`;
}

export function parseValuesText(rawText: string): string[] {
  return rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

const IPV4_RE =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;
const TARGET_HOST_RE =
  /^(?:[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?\.)*[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?\.?$/i;
const CAA_RE = /^(\d{1,3})\s+(issue|issuewild|iodef)\s+"?([^"\s][^"]*)"?$/;

function isValidIpv6(value: string): boolean {
  if (!value.includes(":") || value.includes(":::")) {
    return false;
  }
  const halves = value.split("::");
  if (halves.length > 2) return false;
  const groups = value.split(":").filter((g) => g.length > 0);
  if (halves.length === 1 && groups.length !== 8) return false;
  if (halves.length === 2 && groups.length > 7) return false;
  return groups.every((g) => /^[0-9a-fA-F]{1,4}$/.test(g));
}

export function validateRecordValuesClient(
  recordType: RecordType,
  values: string[],
  recordFqdn: string,
  zoneName: string
): string | null {
  if (recordType === "CNAME" && recordFqdn === zoneName.toLowerCase()) {
    return "CNAME records cannot be created at the root zone apex. Enter a subdomain such as www.";
  }
  if (values.length === 0) {
    return "Enter at least one record value.";
  }

  for (const val of values) {
    if (recordType === "A") {
      if (!IPV4_RE.test(val)) {
        return `Invalid IPv4 address: "${val}". Example: 192.0.2.1`;
      }
    } else if (recordType === "TXT" && val.length > 4096) {
      return "TXT record value exceeds 4096 characters.";
    } else if (recordType === "AAAA") {
      if (!isValidIpv6(val)) {
        return `Invalid IPv6 address: "${val}". Example: 2001:db8::1`;
      }
    } else if (recordType === "CNAME") {
      if (values.length !== 1) {
        return "CNAME records must contain exactly one target hostname.";
      }
      if (!TARGET_HOST_RE.test(val)) {
        return `Invalid CNAME target hostname: "${val}".`;
      }
    } else if (recordType === "NS" || recordType === "PTR") {
      if (!TARGET_HOST_RE.test(val)) {
        return `Invalid ${recordType} hostname: "${val}".`;
      }
    } else if (recordType === "MX") {
      const parts = val.split(/\s+/);
      if (parts.length !== 2 || !/^\d+$/.test(parts[0])) {
        return `Invalid MX value "${val}". Expected "<priority> <mail-server>" (e.g. 10 mail.example.com.).`;
      }
      const prio = Number(parts[0]);
      if (!Number.isInteger(prio) || prio < 0 || prio > 65535) {
        return `MX priority must be 0–65535 in "${val}".`;
      }
      if (!TARGET_HOST_RE.test(parts[1])) {
        return `Invalid MX mail server hostname in "${val}".`;
      }
    } else if (recordType === "SRV") {
      const parts = val.split(/\s+/);
      if (parts.length !== 4 || parts.slice(0, 3).some((n) => !/^\d+$/.test(n))) {
        return `Invalid SRV value "${val}". Expected "<priority> <weight> <port> <target>".`;
      }
      const nums = parts.slice(0, 3).map(Number);
      if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 65535)) {
        return `SRV priority, weight, and port must be integers 0–65535 in "${val}".`;
      }
      if (parts[3] !== "." && !TARGET_HOST_RE.test(parts[3])) {
        return `Invalid SRV target hostname in "${val}".`;
      }
    } else if (recordType === "CAA") {
      const match = CAA_RE.exec(val);
      if (!match || val.split('"').length === 2) {
        return `Invalid CAA value "${val}". Expected '<flags> <issue|issuewild|iodef> "<value>"'.`;
      }
      const flags = Number(match[1]);
      if (flags < 0 || flags > 255) {
        return `CAA flags must be 0–255 in "${val}".`;
      }
    }
  }
  return null;
}
