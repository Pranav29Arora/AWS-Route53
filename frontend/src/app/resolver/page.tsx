"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ComingSoon, type ComingSoonProps } from "@/components/common/ComingSoon";

const RESOLVER_VIEWS: Record<string, Omit<ComingSoonProps, "helpText">> = {
  global: {
    title: "Global resolvers",
    description:
      "Configure globally distributed DNS resolvers for hybrid networks and multi-Region architectures.",
    breadcrumbs: [
      { text: "Route 53", href: "/dashboard" },
      { text: "Global Resolver", href: "/resolver?view=global" },
      { text: "Global resolvers", href: "/resolver?view=global" },
    ],
  },
  shared: {
    title: "Shared DNS views",
    description:
      "Share private DNS resolution views across multiple AWS accounts and VPCs.",
    breadcrumbs: [
      { text: "Route 53", href: "/dashboard" },
      { text: "Global Resolver", href: "/resolver?view=global" },
      { text: "Shared DNS views", href: "/resolver?view=shared" },
    ],
  },
  vpcs: {
    title: "VPCs",
    description:
      "Inspect Amazon VPCs associated with Route 53 Resolver rules, inbound/outbound endpoints, and query logging.",
    breadcrumbs: [
      { text: "Route 53", href: "/dashboard" },
      { text: "VPC Resolver", href: "/resolver?view=vpcs" },
      { text: "VPCs", href: "/resolver?view=vpcs" },
    ],
  },
  inbound: {
    title: "Inbound endpoints",
    description:
      "Allow on-premises DNS resolvers to forward DNS queries into your Amazon VPCs.",
    breadcrumbs: [
      { text: "Route 53", href: "/dashboard" },
      { text: "VPC Resolver", href: "/resolver?view=vpcs" },
      { text: "Inbound endpoints", href: "/resolver?view=inbound" },
    ],
  },
  outbound: {
    title: "Outbound endpoints",
    description:
      "Forward DNS queries from your Amazon VPCs to on-premises DNS servers over AWS Direct Connect or VPN.",
    breadcrumbs: [
      { text: "Route 53", href: "/dashboard" },
      { text: "VPC Resolver", href: "/resolver?view=vpcs" },
      { text: "Outbound endpoints", href: "/resolver?view=outbound" },
    ],
  },
  rules: {
    title: "Rules",
    description:
      "Define conditional forwarding rules for specific domain names from your VPCs to target IP addresses.",
    breadcrumbs: [
      { text: "Route 53", href: "/dashboard" },
      { text: "VPC Resolver", href: "/resolver?view=vpcs" },
      { text: "Rules", href: "/resolver?view=rules" },
    ],
  },
  "query-logging": {
    title: "Query logging",
    description:
      "Log DNS queries originating inside your VPCs to CloudWatch Logs, Amazon S3, or Kinesis Data Firehose.",
    breadcrumbs: [
      { text: "Route 53", href: "/dashboard" },
      { text: "VPC Resolver", href: "/resolver?view=vpcs" },
      { text: "Query logging", href: "/resolver?view=query-logging" },
    ],
  },
  outposts: {
    title: "Outposts",
    description:
      "Create and manage local Route 53 Resolver instances on AWS Outposts.",
    breadcrumbs: [
      { text: "Route 53", href: "/dashboard" },
      { text: "VPC Resolver", href: "/resolver?view=vpcs" },
      { text: "Outposts", href: "/resolver?view=outposts" },
    ],
  },
  firewall: {
    title: "DNS Firewall",
    description:
      "Filter and regulate outbound DNS traffic from your VPCs using managed or custom domain lists.",
    breadcrumbs: [
      { text: "Route 53", href: "/dashboard" },
      { text: "DNS Firewall", href: "/resolver?view=firewall" },
    ],
  },
};

function ResolverContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view") ?? "global";
  const config = RESOLVER_VIEWS[view] ?? RESOLVER_VIEWS.global;

  return <ComingSoon {...config} />;
}

export default function ResolverPage() {
  return (
    <Suspense fallback={null}>
      <ResolverContent />
    </Suspense>
  );
}
