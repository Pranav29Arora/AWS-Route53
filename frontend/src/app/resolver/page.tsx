"use client";

import { PlaceholderServicePage } from "@/components/common/PlaceholderServicePage";

export default function ResolverPage() {
  return (
    <PlaceholderServicePage
      title="Resolver"
      description="Configure inbound and outbound DNS endpoints and conditional forwarding rules for hybrid VPC networks."
      breadcrumbLabel="Resolver"
      href="/resolver"
      category="Resolver"
      helpText="Route 53 Resolver provides bidirectional DNS resolution between Amazon VPCs and on-premises networks over VPN or Direct Connect."
      capabilities={[
        { label: "Endpoint types", value: "Inbound and Outbound VPC endpoints" },
        { label: "Rule types", value: "Forward, System, Recursive" },
      ]}
    />
  );
}
