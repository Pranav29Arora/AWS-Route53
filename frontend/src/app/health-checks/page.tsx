"use client";

import { PlaceholderServicePage } from "@/components/common/PlaceholderServicePage";

export default function HealthChecksPage() {
  return (
    <PlaceholderServicePage
      title="Health checks"
      description="Monitor the health and performance of your web applications, web servers, and other resources."
      breadcrumbLabel="Health checks"
      href="/health-checks"
      category="Availability monitoring"
      helpText="Route 53 health checks monitor endpoints over HTTP, HTTPS, or TCP, track CloudWatch alarms, or aggregate calculated health checks."
      capabilities={[
        { label: "Supported protocols", value: "HTTP, HTTPS, TCP" },
        { label: "Failover integration", value: "DNS Failover routing policy" },
      ]}
    />
  );
}
