"use client";

import { PlaceholderServicePage } from "@/components/common/PlaceholderServicePage";

export default function TrafficPoliciesPage() {
  return (
    <PlaceholderServicePage
      title="Traffic policies"
      description="Use the visual policy editor to manage routing configurations across multiple hosted zones."
      breadcrumbLabel="Traffic policies"
      href="/traffic-policies"
      category="Traffic management"
      helpText="Traffic policies let you create, version, and apply complex routing trees combining weighted, latency, failover, and geolocation rules."
      capabilities={[
        { label: "Policy versioning", value: "Immutable version snapshots" },
        {
          label: "Supported routing rules",
          value: "Weighted, Latency, Failover, Geolocation",
        },
      ]}
    />
  );
}
