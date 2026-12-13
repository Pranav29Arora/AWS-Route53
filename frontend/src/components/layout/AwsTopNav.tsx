"use client";

import Autosuggest, {
  type AutosuggestProps,
} from "@cloudscape-design/components/autosuggest";
import Button from "@cloudscape-design/components/button";
import Popover from "@cloudscape-design/components/popover";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/providers/NotificationProvider";
import { useThemeMode } from "@/providers/ThemeProvider";
import { DEFAULT_ACCOUNT_ID } from "@/utils/constants";
import {
  CONSOLE_SEARCH_ITEMS,
  formatAwsAccountId,
} from "@/utils/navigation";

function SparkleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 1.5L9.4 6.6L14.5 8L9.4 9.4L8 14.5L6.6 9.4L1.5 8L6.6 6.6L8 1.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ServicesGridIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="1.5" y="1.5" width="3" height="3" rx="0.4" />
      <rect x="6.5" y="1.5" width="3" height="3" rx="0.4" />
      <rect x="11.5" y="1.5" width="3" height="3" rx="0.4" />
      <rect x="1.5" y="6.5" width="3" height="3" rx="0.4" />
      <rect x="6.5" y="6.5" width="3" height="3" rx="0.4" />
      <rect x="11.5" y="6.5" width="3" height="3" rx="0.4" />
      <rect x="1.5" y="11.5" width="3" height="3" rx="0.4" />
      <rect x="6.5" y="11.5" width="3" height="3" rx="0.4" />
      <rect x="11.5" y="11.5" width="3" height="3" rx="0.4" />
    </svg>
  );
}

function CloudShellIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect
        x="1.5"
        y="2.5"
        width="13"
        height="11"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M4.5 6L7 8L4.5 10M8 10H11"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HelpCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M6.3 6.2C6.5 5.3 7.2 4.8 8 4.8C9 4.8 9.7 5.4 9.7 6.3C9.7 7.1 9.1 7.5 8.5 7.9C8.1 8.2 8 8.5 8 9.1"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="8" cy="11.3" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function AwsTopNav() {
  const router = useRouter();
  const { user, isLoggingOut, logout } = useAuth();
  const { themeMode, setThemeMode, toggleThemeMode } = useThemeMode();
  const { notifications, notify } = useNotifications();
  const [searchValue, setSearchValue] = useState("");
  const [openHeaderMenu, setOpenHeaderMenu] = useState<
    "notifications" | "settings" | "regions" | "account" | null
  >(null);
  const [notifTab, setNotifTab] = useState<"recent" | "user" | "managed">("recent");
  const [includeSensitive, setIncludeSensitive] = useState(false);
  const [regionTab, setRegionTab] = useState<"regions" | "local-zones">("regions");
  const [visualModeChoice, setVisualModeChoice] = useState<
    "browser" | "light" | "dark"
  >("light");
  const [languageChoice, setLanguageChoice] = useState("Browser default");
  const searchRef = useRef<AutosuggestProps.Ref>(null);
  const rightClusterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (
        rightClusterRef.current &&
        !rightClusterRef.current.contains(event.target as Node)
      ) {
        setOpenHeaderMenu(null);
      }
    };
    window.addEventListener("mousedown", onDocClick);
    return () => window.removeEventListener("mousedown", onDocClick);
  }, []);

  const displayUsername = user?.username ?? "demo-admin";
  const displayEmail = user?.email ?? "Not signed in";
  const formattedAccountId = useMemo(
    () => formatAwsAccountId(DEFAULT_ACCOUNT_ID),
    []
  );
  const compactAccountId = useMemo(
    () => formattedAccountId.replace(/-/g, ""),
    [formattedAccountId]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && event.code === "KeyS") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searchOptions = useMemo(
    () =>
      CONSOLE_SEARCH_ITEMS.map((item) => ({
        value: item.value,
        label: item.label,
        description: item.description,
        tags: item.tags,
      })),
    []
  );

  const handleSearchNavigate = (selectedValue: string) => {
    const match = CONSOLE_SEARCH_ITEMS.find(
      (item) =>
        item.value === selectedValue ||
        item.label.toLowerCase() === selectedValue.toLowerCase()
    );
    if (match?.href) {
      setSearchValue("");
      router.push(match.href);
      return;
    }
    if (selectedValue.trim()) {
      notify({
        type: "info",
        header: "Console search",
        content: `No dedicated page for "${selectedValue.trim()}" in this Route 53 demo. Navigating to Hosted zones.`,
      });
      router.push("/hosted-zones");
    }
  };

  const handleCopyAccountId = async () => {
    try {
      await navigator.clipboard.writeText(formattedAccountId);
      notify({
        type: "success",
        header: "Account ID copied",
        content: `Copied mock AWS account ID ${formattedAccountId} to clipboard.`,
      });
    } catch {
      notify({
        type: "info",
        header: "Mock AWS Account ID",
        content: `Account ID: ${formattedAccountId}`,
      });
    }
  };

  return (
    <div id="aws-top-nav" className="aws-global-header-wrapper">
      <div className="aws-global-header-accent" aria-hidden="true" />
      <header className="aws-global-header" aria-label="AWS Console Global Navigation">
        {/* Left cluster: AWS Logo, Assistant, Divider, Services Grid, Search */}
        <div className="aws-global-header__left">
          <Link
            href="/dashboard"
            className="aws-global-header__logo"
            aria-label="AWS Home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={themeMode === "dark" ? "/aws-logo-dark.svg" : "/aws-logo-light.svg"}
              alt="AWS"
              width={38}
              height={23}
            />
          </Link>

          <button
            type="button"
            className="aws-global-header__icon-btn"
            aria-label="AWS Assistant"
            title="AWS Assistant (Demo)"
            onClick={() =>
              notify({
                type: "info",
                header: "AWS Assistant (Demo)",
                content:
                  "Conversational assistant is simulated in this local Route 53 Console clone.",
              })
            }
          >
            <SparkleIcon size={16} />
          </button>

          <span className="aws-global-header__divider" aria-hidden="true" />

          <Popover
            dismissButton={false}
            position="bottom"
            size="medium"
            triggerType="custom"
            content={
              <SpaceBetween size="xs">
                <Button
                  variant="link"
                  onClick={() => router.push("/hosted-zones")}
                >
                  Route 53 — Scalable DNS and Domain Name System
                </Button>
                <Button
                  variant="link"
                  onClick={() =>
                    notify({
                      type: "info",
                      header: "Mock Services Menu",
                      content:
                        "This demonstration console focuses on Amazon Route 53.",
                    })
                  }
                >
                  VPC / CloudFront / EC2 / S3 / IAM (Mock)
                </Button>
              </SpaceBetween>
            }
          >
            <button
              type="button"
              className="aws-global-header__icon-btn"
              aria-label="Services"
              title="Services"
            >
              <ServicesGridIcon />
            </button>
          </Popover>

          <div className="aws-global-header__search">
            <Autosuggest
              ref={searchRef}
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
              placeholder="Search"
              enteredTextLabel={(value) => `Search "${value}"`}
              empty="No matching Route 53 sections"
            />
            <span className="aws-global-header__search-hint" aria-hidden="true">
              <span>[Option+S]</span>
              <SparkleIcon size={14} />
            </span>
          </div>
        </div>

        {/* Right cluster: CloudShell, Bell, Help, Settings, Global, Account */}
        <div className="aws-global-header__right" ref={rightClusterRef}>
          <button
            type="button"
            className="aws-global-header__icon-btn"
            aria-label="CloudShell"
            title="CloudShell"
            onClick={() => window.dispatchEvent(new CustomEvent("r53-toggle-cloudshell"))}
          >
            <CloudShellIcon />
          </button>

          <div className="aws-account-menu-wrap">
            <div className="aws-global-header__bell-wrap">
              <Button
                variant="icon"
                iconName="notification"
                ariaLabel="Console notifications"
                onClick={() =>
                  setOpenHeaderMenu((prev) =>
                    prev === "notifications" ? null : "notifications"
                  )
                }
              />
              {notifications.length > 0 && (
                <span className="aws-global-header__badge-dot" aria-hidden="true" />
              )}
            </div>
            {openHeaderMenu === "notifications" && (
              <div
                className="aws-account-menu-panel"
                style={{ width: 420, padding: "16px 18px" }}
                role="dialog"
                aria-label="Notifications"
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 12,
                  }}
                >
                  <strong style={{ fontSize: 16 }}>Notifications</strong>
                  <button
                    type="button"
                    className="aws-account-menu-link"
                    style={{ textDecoration: "underline", fontSize: 12.5 }}
                    onClick={() => setOpenHeaderMenu(null)}
                  >
                    Notification centre
                  </button>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 16,
                    borderBottom: "1px solid #e7e4dc",
                    marginBottom: 14,
                    fontSize: 13,
                  }}
                >
                  {(
                    [
                      { id: "recent", label: "Most recent" },
                      { id: "user", label: "User configured" },
                      { id: "managed", label: "AWS managed" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setNotifTab(t.id)}
                      style={{
                        background: "transparent",
                        border: "none",
                        borderBottom:
                          notifTab === t.id
                            ? "2px solid #0972d3"
                            : "2px solid transparent",
                        padding: "6px 2px",
                        fontWeight: notifTab === t.id ? 700 : 400,
                        color: notifTab === t.id ? "#0972d3" : "inherit",
                        cursor: "pointer",
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div style={{ minHeight: 190, fontSize: 13 }}>
                  {notifTab === "user" ? (
                    <div style={{ textAlign: "center", paddingTop: 28 }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>
                        Could not load notification details
                      </div>
                      <div style={{ color: "#5f5b53", fontSize: 12.5 }}>
                        You can view your notifications in{" "}
                        <span style={{ color: "#0972d3", textDecoration: "underline" }}>
                          AWS User Notifications
                        </span>{" "}
                        <span style={{ color: "#0972d3", textDecoration: "underline" }}>
                          Find out more
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <div
                        style={{
                          borderBottom: "1px solid #f0eee9",
                          paddingBottom: 10,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          <span>AWS Health Event</span>
                          <span style={{ fontWeight: 400, fontSize: 12, color: "#5f5b53" }}>
                            6 hours ago
                          </span>
                        </div>
                        <div style={{ fontSize: 12.5, color: "#414d5c" }}>
                          Health Event: AWS ACCOUNT CUSTOMER VERIFICATION
                          SUCCESS in us-east-1 on account {compactAccountId}.
                        </div>
                      </div>
                      {notifications.slice(0, 3).map((n, idx) => (
                        <div
                          key={n.id ?? idx}
                          style={{
                            borderBottom: "1px solid #f0eee9",
                            paddingBottom: 8,
                          }}
                        >
                          <div style={{ fontWeight: 600 }}>{n.header}</div>
                          <div style={{ fontSize: 12, color: "#5f5b53" }}>
                            {n.content}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <label
                  style={{
                    borderTop: "1px solid #e7e4dc",
                    paddingTop: 10,
                    marginTop: 10,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 12.5,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={includeSensitive}
                    onChange={(e) => setIncludeSensitive(e.target.checked)}
                  />
                  <span>Include sensitive events</span>
                </label>
              </div>
            )}
          </div>

          <button
            type="button"
            className="aws-global-header__icon-btn"
            aria-label="Help"
            title="Help"
            onClick={() =>
              notify({
                type: "info",
                header: "Route 53 Help",
                content:
                  "Use the (i) icon in the toolbar below to open contextual documentation for the current page.",
              })
            }
          >
            <HelpCircleIcon />
          </button>

          {/* Settings Gear -> Current user settings popover */}
          <div className="aws-account-menu-wrap">
            <Button
              variant="icon"
              iconName="settings"
              ariaLabel="Current user settings"
              onClick={() =>
                setOpenHeaderMenu((prev) =>
                  prev === "settings" ? null : "settings"
                )
              }
            />
            {openHeaderMenu === "settings" && (
              <div
                className="aws-account-menu-panel"
                style={{ width: 290, padding: "18px 20px" }}
                role="dialog"
                aria-label="Current user settings"
              >
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
                  Current user settings
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label
                    htmlFor="aws-settings-lang"
                    style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}
                  >
                    Language
                  </label>
                  <select
                    id="aws-settings-lang"
                    value={languageChoice}
                    onChange={(e) => setLanguageChoice(e.target.value)}
                    style={{
                      width: "100%",
                      height: 32,
                      borderRadius: 4,
                      border: "1px solid #949088",
                      padding: "0 8px",
                      fontSize: 13,
                      background: "inherit",
                      color: "inherit",
                    }}
                  >
                    <option value="Browser default">Browser default</option>
                    <option value="English">English</option>
                    <option value="Español">Español</option>
                    <option value="Français">Français</option>
                    <option value="日本語">日本語</option>
                  </select>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                    Visual mode - <em style={{ fontWeight: 400 }}>beta</em>
                  </div>
                  {(
                    [
                      { id: "browser", label: "Browser default" },
                      { id: "light", label: "Light" },
                      { id: "dark", label: "Dark" },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 13,
                        marginBottom: 6,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="radio"
                        name="aws-visual-mode"
                        checked={visualModeChoice === opt.id}
                        onChange={() => {
                          setVisualModeChoice(opt.id);
                          if (opt.id === "dark") {
                            setThemeMode("dark");
                          } else {
                            setThemeMode("light");
                          }
                        }}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>

                <button
                  type="button"
                  className="aws-account-menu-link"
                  style={{ textDecoration: "underline", fontSize: 13 }}
                  onClick={() => {
                    setOpenHeaderMenu(null);
                    notify({
                      type: "info",
                      header: "User settings",
                      content: `Language: ${languageChoice} • Theme: ${themeMode}`,
                    });
                  }}
                >
                  See all user settings
                </button>
              </div>
            )}
          </div>

          {/* Global -> Regions & Local Zones popover */}
          <div className="aws-account-menu-wrap">
            <button
              type="button"
              className="aws-account-menu-trigger"
              aria-label="Global region indicator"
              aria-expanded={openHeaderMenu === "regions"}
              onClick={() =>
                setOpenHeaderMenu((prev) =>
                  prev === "regions" ? null : "regions"
                )
              }
            >
              <span style={{ fontSize: 12.5, fontWeight: 500, color: "inherit" }}>
                Global {openHeaderMenu === "regions" ? "▴" : "▾"}
              </span>
            </button>
            {openHeaderMenu === "regions" && (
              <div
                className="aws-account-menu-panel"
                style={{ width: 295, padding: "14px 16px" }}
                role="dialog"
                aria-label="AWS Regions"
              >
                <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                  <button
                    type="button"
                    onClick={() => setRegionTab("regions")}
                    style={{
                      padding: "4px 10px",
                      fontSize: 12.5,
                      fontWeight: 600,
                      border: regionTab === "regions" ? "1.5px solid #0972d3" : "1px solid #d5dbdb",
                      borderRadius: 4,
                      background: "transparent",
                      color: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    Regions
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegionTab("local-zones")}
                    style={{
                      padding: "4px 10px",
                      fontSize: 12.5,
                      fontWeight: 600,
                      border: regionTab === "local-zones" ? "1.5px solid #0972d3" : "1px solid #d5dbdb",
                      borderRadius: 4,
                      background: "transparent",
                      color: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    Local Zones
                  </button>
                </div>

                {regionTab === "regions" ? (
                  <div style={{ maxHeight: 270, overflowY: "auto", fontSize: 12.5 }}>
                    {[
                      {
                        group: "United States",
                        items: [
                          ["N. Virginia", "us-east-1"],
                          ["Ohio", "us-east-2"],
                          ["N. California", "us-west-1"],
                          ["Oregon", "us-west-2"],
                        ],
                      },
                      {
                        group: "Asia Pacific",
                        items: [
                          ["Mumbai", "ap-south-1"],
                          ["Osaka", "ap-northeast-3"],
                          ["Seoul", "ap-northeast-2"],
                          ["Singapore", "ap-southeast-1"],
                          ["Sydney", "ap-southeast-2"],
                          ["Tokyo", "ap-northeast-1"],
                        ],
                      },
                      {
                        group: "Canada",
                        items: [["Central", "ca-central-1"]],
                      },
                      {
                        group: "Europe",
                        items: [
                          ["Frankfurt", "eu-central-1"],
                          ["Ireland", "eu-west-1"],
                          ["London", "eu-west-2"],
                          ["Paris", "eu-west-3"],
                          ["Stockholm", "eu-north-1"],
                        ],
                      },
                      {
                        group: "South America",
                        items: [["São Paulo", "sa-east-1"]],
                      },
                    ].map((sec) => (
                      <div key={sec.group} style={{ marginBottom: 10 }}>
                        <div style={{ fontWeight: 700, marginBottom: 4 }}>
                          {sec.group}
                        </div>
                        {sec.items.map(([name, code]) => (
                          <div
                            key={code}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              padding: "4px 2px",
                              borderBottom: "1px solid #f0eee9",
                              color: "#5f5b53",
                            }}
                          >
                            <span>{name}</span>
                            <span>{code}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                    <div style={{ fontSize: 12, color: "#5f5b53", textDecoration: "underline", marginTop: 6 }}>
                      There are 18 Regions that are not enabled for this account
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: "18px 8px", textAlign: "center", fontSize: 12.5 }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>
                      You haven&apos;t enabled any Local Zones yet.
                    </div>
                    <div style={{ color: "#5f5b53", marginBottom: 12 }}>
                      Get started with AWS Local Zones
                      <br />
                      Available in 35 locations across 17 countries.
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenHeaderMenu(null)}
                      style={{
                        background: "#ffffff",
                        border: "1px solid #949088",
                        borderRadius: 4,
                        padding: "5px 12px",
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Manage Local Zones
                    </button>
                  </div>
                )}

                <div
                  style={{
                    borderTop: "1px solid #e7e4dc",
                    marginTop: 10,
                    paddingTop: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12.5,
                  }}
                >
                  <button
                    type="button"
                    className="aws-account-menu-link"
                    style={{ textDecoration: "underline" }}
                    onClick={() => setOpenHeaderMenu(null)}
                  >
                    Manage Regions
                  </button>
                  <button
                    type="button"
                    className="aws-account-menu-link"
                    style={{ textDecoration: "underline" }}
                    onClick={() => setOpenHeaderMenu(null)}
                  >
                    Manage local zones
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="aws-account-menu-wrap">
            <button
              type="button"
              className="aws-account-menu-trigger"
              aria-label="Account menu"
              aria-expanded={openHeaderMenu === "account"}
              onClick={() =>
                setOpenHeaderMenu((prev) =>
                  prev === "account" ? null : "account"
                )
              }
            >
              <span className="aws-global-header__account-trigger">
                <span className="aws-global-header__account-top">
                  {displayUsername} ({compactAccountId}){" "}
                  {openHeaderMenu === "account" ? "▴" : "▾"}
                </span>
                <span className="aws-global-header__account-sub">
                  {displayUsername}
                </span>
              </span>
            </button>

            {openHeaderMenu === "account" && (
              <div
                className="aws-account-menu-panel"
                role="dialog"
                aria-label="Account details and sign out"
              >
                <div className="aws-account-menu-meta">
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 2 }}>
                      Account ID
                    </div>
                    <button
                      type="button"
                      className="aws-account-menu-copy-btn"
                      onClick={() => void handleCopyAccountId()}
                    >
                      <span aria-hidden="true">&#10697;</span>
                      <span>{formattedAccountId}</span>
                    </button>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 2 }}>
                      Account name
                    </div>
                    <button
                      type="button"
                      className="aws-account-menu-copy-btn"
                      onClick={() => {
                        void navigator.clipboard?.writeText(displayUsername);
                        notify({
                          type: "success",
                          header: "Account name copied",
                          content: `Copied "${displayUsername}" (${displayEmail}).`,
                        });
                      }}
                    >
                      <span aria-hidden="true">&#10697;</span>
                      <span>{displayUsername}</span>
                    </button>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 2 }}>
                      Account colour
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#6f6b63" }}>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 999,
                          background: "#d5dbdb",
                          display: "inline-block",
                        }}
                      />
                      <span>Unset</span>
                    </div>
                  </div>
                </div>

                <div className="aws-account-menu-links">
                  {[
                    "Account",
                    "Organisation",
                    "Service Quotas",
                    "Billing and Cost Management",
                    "Security credentials",
                    "Console mobile app",
                    "Agent Toolkit for AWS",
                  ].map((label) => (
                    <button
                      key={label}
                      type="button"
                      className="aws-account-menu-link"
                      onClick={() => {
                        setOpenHeaderMenu(null);
                        notify({
                          type: "info",
                          header: label,
                          content: `Signed in as ${displayEmail}.`,
                        });
                      }}
                    >
                      {label}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="aws-account-menu-link"
                    onClick={() => {
                      toggleThemeMode();
                      setOpenHeaderMenu(null);
                    }}
                  >
                    {themeMode === "dark"
                      ? "Switch to Light theme"
                      : "Switch to Dark theme"}
                  </button>
                </div>

                <div className="aws-account-menu-actions">
                  <button
                    type="button"
                    className="aws-account-menu-multisession"
                    onClick={() => {
                      setOpenHeaderMenu(null);
                      notify({
                        type: "info",
                        header: "Multi-session support",
                        content:
                          "Multi-session support is simulated in this local SQLite demo.",
                      });
                    }}
                  >
                    Turn on multi-session support
                  </button>
                  <button
                    type="button"
                    className="aws-account-menu-signout"
                    disabled={isLoggingOut}
                    onClick={() => {
                      setOpenHeaderMenu(null);
                      void logout();
                    }}
                  >
                    {isLoggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </div>
  );
}
