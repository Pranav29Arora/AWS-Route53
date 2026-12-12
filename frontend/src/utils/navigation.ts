import type { SideNavigationProps } from "@cloudscape-design/components/side-navigation";

export interface ConsoleSearchItem {
  value: string;
  label: string;
  description: string;
  href?: string;
  category: "Route 53" | "AWS Services";
  tags?: string[];
}

export const ROUTE53_SIDE_NAV_ITEMS: SideNavigationProps.Item[] = [
  { type: "link", text: "Dashboard", href: "/dashboard" },
  { type: "divider" },
  {
    type: "section",
    text: "DNS management",
    defaultExpanded: true,
    items: [{ type: "link", text: "Hosted zones", href: "/hosted-zones" }],
  },
  {
    type: "section",
    text: "Traffic management",
    defaultExpanded: true,
    items: [{ type: "link", text: "Traffic policies", href: "/traffic-policies" }],
  },
  {
    type: "section",
    text: "Availability monitoring",
    defaultExpanded: true,
    items: [{ type: "link", text: "Health checks", href: "/health-checks" }],
  },
  {
    type: "section",
    text: "Resolver",
    defaultExpanded: true,
    items: [
      { type: "link", text: "Resolver", href: "/resolver" },
      { type: "link", text: "Profiles", href: "/profiles" },
    ],
  },
];

export const CONSOLE_SEARCH_ITEMS: ConsoleSearchItem[] = [
  {
    value: "Hosted zones",
    label: "Hosted zones",
    description: "Manage public and private DNS hosted zones and resource records",
    href: "/hosted-zones",
    category: "Route 53",
    tags: ["dns", "domains", "records", "zones"],
  },
  {
    value: "Dashboard",
    label: "Route 53 Dashboard",
    description: "Overview of hosted zones, health checks, and DNS operations",
    href: "/dashboard",
    category: "Route 53",
    tags: ["overview", "summary", "home"],
  },
  {
    value: "Health checks",
    label: "Health checks",
    description: "Monitor endpoint availability and configure DNS failover",
    href: "/health-checks",
    category: "Route 53",
    tags: ["monitoring", "failover", "endpoints"],
  },
  {
    value: "Traffic policies",
    label: "Traffic policies",
    description: "Create visual routing trees using weighted, latency, and geo rules",
    href: "/traffic-policies",
    category: "Route 53",
    tags: ["routing", "traffic flow", "weighted"],
  },
  {
    value: "Resolver",
    label: "Route 53 Resolver",
    description: "Manage inbound/outbound VPC endpoints and forwarding rules",
    href: "/resolver",
    category: "Route 53",
    tags: ["vpc", "hybrid", "forwarding"],
  },
  {
    value: "Profiles",
    label: "Route 53 Profiles",
    description: "Share standardized DNS and Resolver rules across VPCs and accounts",
    href: "/profiles",
    category: "Route 53",
    tags: ["ram", "vpc", "rules"],
  },
];

export function formatAwsAccountId(accountId: string): string {
  const digits = accountId.replace(/\D/g, "").padStart(12, "0").slice(0, 12);
  return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8, 12)}`;
}
