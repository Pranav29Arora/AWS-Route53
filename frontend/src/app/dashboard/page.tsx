"use client";

import { ComingSoon } from "@/components/common/ComingSoon";

export default function DashboardPage() {
  return (
    <ComingSoon
      title="Dashboard"
      description="View an overview of your Route 53 DNS hosted zones, domain registrations, health checks, and resolver activity."
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Dashboard", href: "/dashboard" },
      ]}
    />
  );
}
