"use client";

import { ComingSoon } from "@/components/common/ComingSoon";

export default function ProfilesPage() {
  return (
    <ComingSoon
      title="Profiles"
      description="Create reusable Route 53 Profiles to apply private hosted zones, Resolver rules, and DNS Firewall configurations across VPCs and accounts."
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Profiles", href: "/profiles" },
      ]}
    />
  );
}
