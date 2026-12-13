"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ComingSoon } from "@/components/common/ComingSoon";

function HealthChecksContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");

  if (view === "arc") {
    return (
      <ComingSoon
        title="Application Recovery Controller"
        description="Monitor application readiness, manage routing control shifts, and coordinate multi-Region failover."
        breadcrumbs={[
          { text: "Route 53", href: "/dashboard" },
          {
            text: "Application Recovery Controller",
            href: "/health-checks?view=arc",
          },
        ]}
      />
    );
  }

  return (
    <ComingSoon
      title="Health checks"
      description="Monitor the health and availability of your web applications, endpoints, and CloudWatch alarms for automated DNS failover."
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Health checks", href: "/health-checks" },
      ]}
    />
  );
}

export default function HealthChecksPage() {
  return (
    <Suspense fallback={null}>
      <HealthChecksContent />
    </Suspense>
  );
}
