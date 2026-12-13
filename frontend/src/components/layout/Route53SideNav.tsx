"use client";

import SideNavigation, {
  type SideNavigationProps,
} from "@cloudscape-design/components/side-navigation";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { ROUTE53_SIDE_NAV_ITEMS } from "@/utils/navigation";

function SideNavInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const view = searchParams.get("view");
  const activeHref = pathname.startsWith("/hosted-zones")
    ? "/hosted-zones"
    : view
      ? `${pathname}?view=${view}`
      : pathname;

  const itemsWithBadges: SideNavigationProps.Item[] = useMemo(
    () =>
      ROUTE53_SIDE_NAV_ITEMS.map((item) => {
        if (item.type === "section" && item.text === "Global Resolver") {
          return {
            ...item,
            items: item.items.map((child) =>
              child.type === "link"
                ? {
                    ...child,
                    info: (
                      <span
                        style={{
                          color: "#006ce0",
                          borderBottom: "1px dashed #006ce0",
                          fontSize: "12px",
                          fontWeight: 600,
                          lineHeight: 1.2,
                        }}
                      >
                        New
                      </span>
                    ),
                  }
                : child
            ),
          };
        }
        return item;
      }),
    []
  );

  return (
    <SideNavigation
      activeHref={activeHref}
      header={{ text: "Route 53", href: "/dashboard" }}
      items={itemsWithBadges}
      onFollow={(event) => {
        if (!event.detail.external && event.detail.href) {
          event.preventDefault();
          router.push(event.detail.href);
        }
      }}
    />
  );
}

export function Route53SideNav() {
  return (
    <Suspense fallback={null}>
      <SideNavInner />
    </Suspense>
  );
}
