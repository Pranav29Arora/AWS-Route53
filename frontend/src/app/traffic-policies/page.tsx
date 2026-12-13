"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ComingSoon } from "@/components/common/ComingSoon";

function TrafficPoliciesContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");

  if (view === "cidr") {
    return (
      <ComingSoon
        title="CIDR collections"
        description="Group IP address ranges in CIDR notation to route traffic based on the geographic or network origin of DNS queries."
        breadcrumbs={[
          { text: "Route 53", href: "/dashboard" },
          { text: "IP-based routing", href: "/traffic-policies?view=cidr" },
          { text: "CIDR collections", href: "/traffic-policies?view=cidr" },
        ]}
      />
    );
  }

  if (view === "records") {
    return (
      <ComingSoon
        title="Policy records"
        description="Associate Route 53 traffic policies with DNS names in your hosted zones to apply complex routing trees."
        breadcrumbs={[
          { text: "Route 53", href: "/dashboard" },
          { text: "Traffic flow", href: "/traffic-policies" },
          { text: "Policy records", href: "/traffic-policies?view=records" },
        ]}
      />
    );
  }

  return (
    <ComingSoon
      title="Traffic policies"
      description="Create and manage visual traffic flow routing configurations using weighted, latency, failover, and geolocation rules."
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Traffic flow", href: "/traffic-policies" },
        { text: "Traffic policies", href: "/traffic-policies" },
      ]}
    />
  );
}

export default function TrafficPoliciesPage() {
  return (
    <Suspense fallback={null}>
      <TrafficPoliciesContent />
    </Suspense>
  );
}
