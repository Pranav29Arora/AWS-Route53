"use client";

import SideNavigation from "@cloudscape-design/components/side-navigation";
import { usePathname, useRouter } from "next/navigation";
import { ROUTE53_SIDE_NAV_ITEMS } from "@/utils/navigation";

export function Route53SideNav() {
  const pathname = usePathname();
  const router = useRouter();

  const activeHref =
    pathname.startsWith("/hosted-zones") ? "/hosted-zones" : pathname;

  return (
    <SideNavigation
      activeHref={activeHref}
      header={{ text: "Route 53", href: "/dashboard" }}
      items={ROUTE53_SIDE_NAV_ITEMS}
      onFollow={(event) => {
        if (!event.detail.external && event.detail.href) {
          event.preventDefault();
          router.push(event.detail.href);
        }
      }}
    />
  );
}
