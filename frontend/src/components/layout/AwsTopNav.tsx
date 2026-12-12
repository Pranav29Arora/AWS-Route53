"use client";

import Autosuggest from "@cloudscape-design/components/autosuggest";
import TopNavigation, {
  type TopNavigationProps,
} from "@cloudscape-design/components/top-navigation";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/providers/NotificationProvider";
import { useThemeMode } from "@/providers/ThemeProvider";
import { DEFAULT_ACCOUNT_ID } from "@/utils/constants";
import {
  CONSOLE_SEARCH_ITEMS,
  formatAwsAccountId,
} from "@/utils/navigation";

export function AwsTopNav() {
  const router = useRouter();
  const { user, expiresAt, isLoggingOut, logout } = useAuth();
  const { themeMode, toggleThemeMode } = useThemeMode();
  const { notifications, notify } = useNotifications();
  const [searchValue, setSearchValue] = useState("");

  const displayUsername = user?.username ?? "guest";
  const displayEmail = user?.email ?? "Not signed in";
  const formattedAccountId = useMemo(
    () => formatAwsAccountId(DEFAULT_ACCOUNT_ID),
    []
  );

  const searchOptions = useMemo(
    () => [
      {
        label: "Route 53 Console",
        options: CONSOLE_SEARCH_ITEMS.map((item) => ({
          value: item.value,
          label: item.label,
          description: item.description,
          tags: item.tags,
        })),
      },
    ],
    []
  );

  const handleSearchNavigate = (query: string) => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return;
    }
    const match = CONSOLE_SEARCH_ITEMS.find(
      (item) =>
        item.value.toLowerCase() === normalized ||
        item.label.toLowerCase().includes(normalized) ||
        item.tags?.some((tag) => tag.includes(normalized))
    );
    if (match?.href) {
      setSearchValue("");
      router.push(match.href);
      return;
    }
    notify({
      type: "info",
      header: `No exact match for "${query}"`,
      content:
        "Global console search currently indexes Route 53 sections (Hosted zones, Health checks, Traffic policies, Resolver, Profiles).",
    });
  };

  const handleCopyAccountId = async () => {
    try {
      await navigator.clipboard.writeText(DEFAULT_ACCOUNT_ID);
      notify({
        type: "success",
        header: "Account ID copied",
        content: `Copied mock AWS Account ID ${formattedAccountId} to clipboard.`,
      });
    } catch {
      notify({
        type: "info",
        header: `Account ID: ${formattedAccountId}`,
        content: "Clipboard permission unavailable; copy directly from the menu.",
      });
    }
  };

  const utilities: TopNavigationProps.Utility[] = [
    {
      type: "menu-dropdown",
      text: "Services",
      title: "AWS Services (Mock)",
      iconName: "grid-view",
      ariaLabel: "Services menu",
      disableUtilityCollapse: true,
      items: [
        {
          text: "Networking & Content Delivery",
          items: [
            { id: "svc-route53", text: "Route 53 — Scalable DNS and Domain Name System" },
            { id: "svc-vpc", text: "VPC — Isolated Cloud Resources (Mock)" },
            { id: "svc-cloudfront", text: "CloudFront — Global Content Delivery (Mock)" },
          ],
        },
        {
          text: "Compute & Storage",
          items: [
            { id: "svc-ec2", text: "EC2 — Virtual Servers in the Cloud (Mock)" },
            { id: "svc-s3", text: "S3 — Scalable Storage in the Cloud (Mock)" },
          ],
        },
        {
          text: "Security, Identity, & Compliance",
          items: [
            { id: "svc-iam", text: "IAM — Manage Access to AWS Resources (Mock)" },
          ],
        },
      ],
      onItemClick: ({ detail }) => {
        if (detail.id === "svc-route53") {
          router.push("/hosted-zones");
          return;
        }
        notify({
          type: "info",
          header: "Mock Services Menu",
          content:
            "This demonstration console focuses on Amazon Route 53.",
        });
      },
    },
    {
      type: "button",
      iconName: "notification",
      ariaLabel: "Console notifications",
      badge: notifications.length > 0,
      onClick: () => {
        notify({
          type: "info",
          header: "Route 53 Console Notifications",
          content:
            "Operation confirmations, session events, and validation alerts appear here.",
        });
      },
    },
    {
      type: "menu-dropdown",
      text: "Global",
      title: "Route 53 Region",
      iconName: "globe",
      ariaLabel: "Global region indicator",
      disableTextCollapse: true,
      items: [
        {
          id: "region-global",
          text: "Global (Active)",
          description: "Route 53 DNS is a global service",
          disabled: true,
        },
        {
          id: "region-resolver-note",
          text: "US East (N. Virginia) us-east-1",
          description: "Regional context used for Resolver endpoints",
        },
      ],
      onItemClick: ({ detail }) => {
        if (detail.id === "region-resolver-note") {
          notify({
            type: "info",
            header: "Route 53 uses Global scope",
            content:
              "Hosted zones and health checks operate globally. Regional selection applies only to Route 53 Resolver.",
          });
        }
      },
    },
    {
      type: "button",
      text: themeMode === "dark" ? "Light" : "Dark",
      title: themeMode === "dark" ? "Switch to light mode" : "Switch to dark mode",
      iconName: "light-dark",
      ariaLabel: "Toggle color theme",
      onClick: toggleThemeMode,
    },
    {
      type: "menu-dropdown",
      text: `${displayUsername} @ ${formattedAccountId}`,
      title: displayUsername,
      description: `${displayEmail} • Mock Account ${formattedAccountId}`,
      iconName: "user-profile",
      ariaLabel: "Account menu",
      items: [
        {
          id: "account-info",
          text: `Signed in as ${displayEmail}`,
          disabled: true,
        },
        ...(expiresAt
          ? [
              {
                id: "session-exp",
                text: `Session expires: ${new Date(expiresAt).toLocaleString()}`,
                disabled: true,
              },
            ]
          : []),
        {
          id: "copy-account",
          text: `Copy Account ID (${formattedAccountId})`,
        },
        {
          id: "auth-logout",
          text: isLoggingOut ? "Signing out..." : "Sign out",
          disabled: isLoggingOut,
        },
      ],
      onItemClick: ({ detail }) => {
        if (detail.id === "copy-account") {
          void handleCopyAccountId();
        } else if (detail.id === "auth-logout") {
          void logout();
        }
      },
    },
  ];

  return (
    <div
      id="aws-top-nav"
      style={{ position: "sticky", top: 0, zIndex: 1002 }}
    >
      <TopNavigation
        visualContext="top-navigation"
        identity={{
          href: "/hosted-zones",
          title: "Route 53",
          logo: {
            src: "/route53-mark.svg",
            alt: "Amazon Route 53",
          },
          onFollow: (event) => {
            event.preventDefault();
            router.push("/hosted-zones");
          },
        }}
        search={
          <Autosuggest
            value={searchValue}
            onChange={({ detail }) => setSearchValue(detail.value)}
            onSelect={({ detail }) => handleSearchNavigate(detail.value)}
            onKeyDown={({ detail }) => {
              if (detail.key === "Enter") {
                handleSearchNavigate(searchValue);
              }
            }}
            options={searchOptions}
            filteringType="auto"
            ariaLabel="Search Route 53 and AWS services"
            placeholder="Search for features, services, or docs..."
            enteredTextLabel={(value) => `Search "${value}"`}
            empty="No matching Route 53 sections"
          />
        }
        utilities={utilities}
        i18nStrings={{
          searchIconAriaLabel: "Search",
          searchDismissIconAriaLabel: "Close search",
          overflowMenuTriggerText: "More",
          overflowMenuTitleText: "Console utilities",
          overflowMenuBackIconAriaLabel: "Back",
          overflowMenuDismissIconAriaLabel: "Close menu",
        }}
      />
    </div>
  );
}
