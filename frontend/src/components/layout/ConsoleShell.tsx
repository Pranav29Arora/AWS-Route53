"use client";

import AppLayout, {
  type AppLayoutProps,
} from "@cloudscape-design/components/app-layout";
import Box from "@cloudscape-design/components/box";
import BreadcrumbGroup, {
  type BreadcrumbGroupProps,
} from "@cloudscape-design/components/breadcrumb-group";
import Flashbar from "@cloudscape-design/components/flashbar";
import HelpPanel from "@cloudscape-design/components/help-panel";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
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
  const { isAuthenticated, isLoading } = useAuth();
  const { notifications } = useNotifications();
  const [navigationOpen, setNavigationOpen] = useState(true);
  const [toolsOpen, setToolsOpen] = useState(defaultToolsOpen);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const openTools = useCallback(() => setToolsOpen(true), []);
  const closeTools = useCallback(() => setToolsOpen(false), []);
  const toolsCtx = useMemo(
    () => ({ openTools, closeTools }),
    [openTools, closeTools]
  );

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
        <AppLayout
          headerSelector="#aws-top-nav"
          footerSelector="#aws-console-footer"
          contentType={contentType}
          maxContentWidth={maxContentWidth}
          disableContentPaddings={disableContentPaddings}
          stickyNotifications
          navigationOpen={navigationOpen}
          onNavigationChange={({ detail }) => setNavigationOpen(detail.open)}
          toolsOpen={toolsOpen}
          onToolsChange={({ detail }) => setToolsOpen(detail.open)}
          tools={tools ?? DEFAULT_HELP_PANEL}
          ariaLabels={{
            navigation: "Route 53 navigation drawer",
            navigationClose: "Close navigation drawer",
            navigationToggle: "Open navigation drawer",
            notifications: "Notifications",
            tools: "Help panel",
            toolsClose: "Close help panel",
            toolsToggle: "Open help panel",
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
        <AwsConsoleFooter />
      </div>
    </ConsoleToolsContext.Provider>
  );
}
