"use client";

import { PlaceholderServicePage } from "@/components/common/PlaceholderServicePage";

export default function ProfilesPage() {
  return (
    <PlaceholderServicePage
      title="Profiles"
      description="Standardize private hosted zones, DNS Firewall rule groups, and Resolver rules across VPCs and accounts."
      breadcrumbLabel="Profiles"
      href="/profiles"
      category="Resolver"
      helpText="Route 53 Profiles allow you to bundle DNS configurations and associate or share them uniformly across multiple VPCs."
      capabilities={[
        { label: "Resource sharing", value: "AWS RAM multi-account sharing" },
        {
          label: "Included resources",
          value: "Private hosted zones, Resolver rules, DNS Firewall",
        },
      ]}
    />
  );
}
