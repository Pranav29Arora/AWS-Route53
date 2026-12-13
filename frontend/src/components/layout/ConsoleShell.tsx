"use client";

import { type AppLayoutProps } from "@cloudscape-design/components/app-layout";
import AppLayoutToolbar from "@cloudscape-design/components/app-layout-toolbar";
import Box from "@cloudscape-design/components/box";
import BreadcrumbGroup, {
  type BreadcrumbGroupProps,
} from "@cloudscape-design/components/breadcrumb-group";
import Button from "@cloudscape-design/components/button";
import Flashbar from "@cloudscape-design/components/flashbar";
import HelpPanel from "@cloudscape-design/components/help-panel";
import Modal from "@cloudscape-design/components/modal";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import Table from "@cloudscape-design/components/table";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { AwsConsoleFooter } from "@/components/layout/AwsConsoleFooter";
import { AwsTopNav } from "@/components/layout/AwsTopNav";
import { Route53SideNav } from "@/components/layout/Route53SideNav";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/providers/NotificationProvider";

interface ConsoleToolsContextValue {
  openTools: () => void;
  closeTools: () => void;
}

const ConsoleToolsContext = createContext<ConsoleToolsContextValue>({
  openTools: () => {},
  closeTools: () => {},
});

export function useConsoleTools() {
  return useContext(ConsoleToolsContext);
}

interface ConsoleShellProps {
  children: ReactNode;
  breadcrumbs: BreadcrumbGroupProps.Item[];
  contentType?: AppLayoutProps.ContentType;
  maxContentWidth?: number;
  disableContentPaddings?: boolean;
  tools?: ReactNode;
  defaultToolsOpen?: boolean;
}

const DEFAULT_HELP_PANEL = (
  <HelpPanel header={<h2>Amazon Route 53</h2>}>
    <Box variant="p">
      Amazon Route 53 is a highly available and scalable Domain Name System
      (DNS) web service. Use the navigation drawer to switch between Hosted
      zones, Traffic policies, Health checks, Resolver, and Profiles.
    </Box>
  </HelpPanel>
);

function subscribeViewport(callback: () => void): () => void {
  const mql = window.matchMedia("(min-width: 960px)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getIsDesktopViewport(): boolean {
  return window.innerWidth >= 960;
}

function getServerDesktopViewport(): boolean {
  return true;
}

export function ConsoleShell({
  children,
  breadcrumbs,
  contentType = "default",
  maxContentWidth,
  disableContentPaddings = false,
  tools,
  defaultToolsOpen = false,
}: ConsoleShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();
  const { notifications } = useNotifications();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const isDesktop = useSyncExternalStore(
    subscribeViewport,
    getIsDesktopViewport,
    getServerDesktopViewport
  );
  const [navOverride, setNavOverride] = useState<boolean | null>(null);
  const navigationOpen = navOverride ?? isDesktop;
  const [activeDrawerId, setActiveDrawerId] = useState<string | null>(
    defaultToolsOpen ? "help" : null
  );
  const [recordingActions, setRecordingActions] = useState(false);
  const [cloudshellOpen, setCloudshellOpen] = useState(false);
  const [shellInput, setShellInput] = useState("");
  const [shellLines, setShellLines] = useState<string[]>([
    "AWS CloudShell (Local Route 53 Sandbox — Region: us-east-1)",
    'Type "help" or "aws route53 list-hosted-zones" and press Enter.',
  ]);

  useEffect(() => {
    const onToggleShell = () => setCloudshellOpen((prev) => !prev);
    const onOpenShortcuts = () => setShortcutsOpen(true);
    window.addEventListener("r53-toggle-cloudshell", onToggleShell);
    window.addEventListener("r53-open-shortcuts", onOpenShortcuts);
    return () => {
      window.removeEventListener("r53-toggle-cloudshell", onToggleShell);
      window.removeEventListener("r53-open-shortcuts", onOpenShortcuts);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (event.key === "Escape") {
        if (shortcutsOpen) {
          setShortcutsOpen(false);
          return;
        }
        if (cloudshellOpen) {
          setCloudshellOpen(false);
          return;
        }
        if (activeDrawerId) {
          setActiveDrawerId(null);
          return;
        }
        return;
      }

      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase() ?? "";
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      if (event.key === "/") {
        const filterInput = document.querySelector<HTMLInputElement>(
          'main input[placeholder*="Filter"], main input[aria-label*="Filter"], main input[type="search"]'
        );
        if (filterInput) {
          event.preventDefault();
          filterInput.focus();
        }
        return;
      }

      if (event.key.toLowerCase() === "r") {
        const refreshBtn = document.querySelector<HTMLButtonElement>(
          'main button[aria-label*="Refresh"]'
        );
        if (refreshBtn && !refreshBtn.disabled) {
          event.preventDefault();
          refreshBtn.click();
        }
        return;
      }

      if (event.key.toLowerCase() === "c") {
        if (pathname === "/hosted-zones") {
          event.preventDefault();
          router.push("/hosted-zones/create");
          return;
        }
        const zoneMatch = /^\/hosted-zones\/([^/]+)$/.exec(pathname);
        if (zoneMatch && zoneMatch[1] !== "create") {
          event.preventDefault();
          router.push(`/hosted-zones/${zoneMatch[1]}/records/create`);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeDrawerId, cloudshellOpen, pathname, router, shortcutsOpen]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const openTools = useCallback(() => setActiveDrawerId("help"), []);
  const closeTools = useCallback(() => setActiveDrawerId(null), []);
  const toolsCtx = useMemo(
    () => ({ openTools, closeTools }),
    [openTools, closeTools]
  );

  const handleShellCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = shellInput.trim();
    if (!cmd) return;
    if (cmd === "clear") {
      setShellLines([]);
      setShellInput("");
      return;
    }
    const output =
      cmd === "help"
        ? "Available commands: aws route53 list-hosted-zones | whoami | clear"
        : cmd.includes("list-hosted-zones")
          ? '{"HostedZones": [{"Name": "example.com.", "CallerReference": "seed-public-1"}]}'
          : cmd === "whoami"
            ? "demo-admin @ 1234-5678-9012 (us-east-1)"
            : `Executed "${cmd}" (simulated local CloudShell).`;
    setShellLines((prev) => [...prev, `[demo-admin@cloudshell ~]$ ${cmd}`, output]);
    setShellInput("");
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="aws-console-wrapper">
        <Box textAlign="center" padding={{ top: "xxxl" }}>
          <SpaceBetween size="s" alignItems="center">
            <Spinner size="large" />
            <Box color="text-body-secondary">
              {isLoading
                ? "Verifying Route 53 console session..."
                : "Redirecting to sign-in..."}
            </Box>
          </SpaceBetween>
        </Box>
      </div>
    );
  }

  return (
    <ConsoleToolsContext.Provider value={toolsCtx}>
      <div className="aws-console-wrapper">
        <AwsTopNav />
        <AppLayoutToolbar
          headerSelector="#aws-top-nav"
          footerSelector="#aws-console-footer"
          contentType={contentType}
          maxContentWidth={maxContentWidth}
          disableContentPaddings={disableContentPaddings}
          stickyNotifications
          navigationOpen={navigationOpen}
          onNavigationChange={({ detail }) => setNavOverride(detail.open)}
          activeDrawerId={activeDrawerId}
          onDrawerChange={({ detail }) => setActiveDrawerId(detail.activeDrawerId)}
          drawers={[
            {
              id: "help",
              content: tools ?? DEFAULT_HELP_PANEL,
              trigger: { iconName: "status-info" },
              ariaLabels: {
                drawerName: "Help panel",
                closeButton: "Close help panel",
                triggerButton: "Open help panel",
              },
            },
            {
              id: "console-to-code",
              content: (
                <HelpPanel
                  header={<h2>Console-to-Code</h2>}
                >
                  <SpaceBetween size="m">
                    <Box variant="h4">
                      Console-to-Code generates code for console actions
                    </Box>
                    <Box color="text-body-secondary">
                      Console-to-Code records your actions and suggests optimal
                      code in CLI, CDK, SDK, and CloudFormation formats.
                    </Box>
                    <Box variant="strong">Generate code in 4 simple steps</Box>
                    <SpaceBetween size="xs">
                      <div>
                        <strong>Step 1: Start recording</strong> — Choose Start
                        recording to capture your actions in the console.
                      </div>
                      <div>
                        <strong>Step 2: Select actions</strong> — Select your
                        recorded actions and review code.
                      </div>
                      <div>
                        <strong>Step 3: Export code</strong> — Copy or download
                        in CLI or SDK format.
                      </div>
                      <div>
                        <strong>Step 4: Generate IaC code - optional</strong>
                      </div>
                    </SpaceBetween>
                    <Button
                      variant="primary"
                      onClick={() => setRecordingActions((prev) => !prev)}
                    >
                      {recordingActions ? "Stop recording" : "Start recording"}
                    </Button>
                  </SpaceBetween>
                </HelpPanel>
              ),
              trigger: { iconName: "script" },
              ariaLabels: {
                drawerName: "Console-to-Code",
                closeButton: "Close Console-to-Code",
                triggerButton: "Open Console-to-Code",
              },
            },
          ]}
          ariaLabels={{
            navigation: "Route 53 navigation drawer",
            navigationClose: "Close navigation drawer",
            navigationToggle: "Open navigation drawer",
            notifications: "Notifications",
          }}
          notifications={
            notifications.length > 0 ? (
              <Flashbar items={notifications} stackItems />
            ) : undefined
          }
          breadcrumbs={
            <BreadcrumbGroup
              items={breadcrumbs}
              ariaLabel="Breadcrumbs"
              onFollow={(event) => {
                event.preventDefault();
                if (event.detail.href) {
                  router.push(event.detail.href);
                }
              }}
            />
          }
          navigation={<Route53SideNav />}
          content={children}
        />

        {cloudshellOpen && (
          <section
            aria-label="AWS CloudShell"
            style={{
              position: "fixed",
              left: 0,
              right: 0,
              bottom: 35,
              height: 260,
              background: "#111214",
              color: "#e9ebed",
              borderTop: "2px solid #414d5c",
              zIndex: 1001,
              display: "flex",
              flexDirection: "column",
              fontFamily: "Consolas, Monaco, 'Courier New', monospace",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "6px 16px",
                background: "#1a1d21",
                borderBottom: "1px solid #2d333b",
                fontFamily: "inherit",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 13 }}>
                <strong>CloudShell</strong>
                <span style={{ color: "#75b4ee", borderBottom: "2px solid #75b4ee", paddingBottom: 2 }}>
                  us-east-1
                </span>
              </div>
              <button
                type="button"
                aria-label="Close CloudShell"
                onClick={() => setCloudshellOpen(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#d5dbdb",
                  fontSize: 18,
                  cursor: "pointer",
                }}
              >
                &times;
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "10px 16px", fontSize: 12.5 }}>
              {shellLines.map((line, i) => (
                <div key={i} style={{ marginBottom: 4 }}>
                  {line}
                </div>
              ))}
              <form
                onSubmit={handleShellCommand}
                style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}
              >
                <span style={{ color: "#75b4ee" }}>[demo-admin@cloudshell ~]$</span>
                <input
                  type="text"
                  value={shellInput}
                  onChange={(e) => setShellInput(e.target.value)}
                  placeholder="Type help or aws route53 list-hosted-zones"
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: "#ffffff",
                    fontFamily: "inherit",
                    fontSize: 12.5,
                  }}
                />
              </form>
            </div>
          </section>
        )}

        <Modal
          visible={shortcutsOpen}
          onDismiss={() => setShortcutsOpen(false)}
          header="Keyboard shortcuts"
          footer={
            <Box float="right">
              <Button variant="primary" onClick={() => setShortcutsOpen(false)}>
                Close
              </Button>
            </Box>
          }
        >
          <SpaceBetween size="s">
            <Box variant="p" color="text-body-secondary">
              Single-key shortcuts are disabled while typing inside form inputs
              and do not override browser modifier shortcuts.
            </Box>
            <Table
              variant="embedded"
              columnDefinitions={[
                {
                  id: "key",
                  header: "Shortcut",
                  width: 110,
                  cell: (item) => <code>{item.key}</code>,
                },
                {
                  id: "action",
                  header: "Action",
                  cell: (item) => item.action,
                },
              ]}
              items={[
                { key: "/", action: "Focus search / filter input on the current table" },
                {
                  key: "c",
                  action: "Create hosted zone (on Hosted zones) or Create record (inside a zone)",
                },
                { key: "r", action: "Refresh the current table" },
                { key: "Esc", action: "Close open dialogs, drawers, or CloudShell" },
                { key: "?", action: "Open or close this keyboard shortcuts dialog" },
              ]}
            />
          </SpaceBetween>
        </Modal>

        <AwsConsoleFooter />
      </div>
    </ConsoleToolsContext.Provider>
  );
}
