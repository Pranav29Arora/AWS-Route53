"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ComingSoon } from "@/components/common/ComingSoon";

function DomainsContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");

  if (view === "requests") {
    return (
      <ComingSoon
        title="Requests"
        description="Track the status of domain registrations, transfers, renewals, and contact update requests."
        breadcrumbs={[
          { text: "Route 53", href: "/dashboard" },
          { text: "Domains", href: "/domains?view=registered" },
          { text: "Requests", href: "/domains?view=requests" },
        ]}
      />
    );
  }

  return (
    <ComingSoon
      title="Registered domains"
      description="Register new domain names, transfer existing domains to Route 53, and manage WHOIS contacts and auto-renewal settings."
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Domains", href: "/domains?view=registered" },
        { text: "Registered domains", href: "/domains?view=registered" },
      ]}
    />
  );
}

export default function DomainsPage() {
  return (
    <Suspense fallback={null}>
      <DomainsContent />
    </Suspense>
  );
}
