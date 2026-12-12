"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import HelpPanel from "@cloudscape-design/components/help-panel";
import KeyValuePairs from "@cloudscape-design/components/key-value-pairs";
import SpaceBetween from "@cloudscape-design/components/space-between";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import { useRouter } from "next/navigation";
import { ConsoleShell } from "@/components/layout/ConsoleShell";
import { useHealthCheck } from "@/hooks/useHealthCheck";
import { useNotifications } from "@/providers/NotificationProvider";

export default function DashboardPage() {
  const router = useRouter();
  const { notify } = useNotifications();
  const { data, isLoading, isError } = useHealthCheck();

  return (
    <ConsoleShell
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Dashboard", href: "/dashboard" },
      ]}
      tools={
        <HelpPanel header={<h2>Route 53 Dashboard</h2>}>
          <Box variant="p">
            The Route 53 dashboard provides quick access to DNS management,
            traffic management, availability monitoring, and Resolver tools.
          </Box>
        </HelpPanel>
      }
    >
      <SpaceBetween size="l">
        <Header
          variant="h1"
          description="Scalable domain name system (DNS) web service"
          actions={
            <Button
              variant="primary"
              onClick={() => router.push("/hosted-zones")}
            >
              Manage hosted zones
            </Button>
          }
        >
          Route 53 Dashboard
        </Header>

        <Alert
          type="info"
          header="Dashboard overview (Coming soon)"
          action={
            <Button
              onClick={() =>
                notify({
                  type: "info",
                  header: "Dashboard metrics placeholder",
                  content:
                    "Live hosted zone and record counts will appear here once backend CRUD endpoints are connected.",
                })
              }
            >
              View details
            </Button>
          }
        >
          Aggregate account telemetry and quota panels are placeholder sections.
          Navigate to <strong>Hosted zones</strong> to manage domains and
          records.
        </Alert>

        <ColumnLayout columns={3} variant="text-grid">
          <Container header={<Header variant="h2">DNS management</Header>}>
            <SpaceBetween size="s">
              <Box color="text-body-secondary">
                Create public or private hosted zones and configure authoritative
                DNS resource record sets.
              </Box>
              <Button onClick={() => router.push("/hosted-zones")}>
                Hosted zones
              </Button>
            </SpaceBetween>
          </Container>

          <Container header={<Header variant="h2">Traffic management</Header>}>
            <SpaceBetween size="s">
              <Box color="text-body-secondary">
                Build routing policies using weighted, latency-based, failover,
                and geolocation routing rules.
              </Box>
              <Button onClick={() => router.push("/traffic-policies")}>
                Traffic policies
              </Button>
            </SpaceBetween>
          </Container>

          <Container
            header={<Header variant="h2">Availability monitoring</Header>}
          >
            <SpaceBetween size="s">
              <Box color="text-body-secondary">
                Configure endpoint health checks and automated DNS failover for
                high availability.
              </Box>
              <Button onClick={() => router.push("/health-checks")}>
                Health checks
              </Button>
            </SpaceBetween>
          </Container>
        </ColumnLayout>

        <Container header={<Header variant="h2">Local console status</Header>}>
          <KeyValuePairs
            columns={3}
            items={[
              {
                label: "Backend API",
                value: isLoading ? (
                  <StatusIndicator type="loading">
                    Checking port 8000...
                  </StatusIndicator>
                ) : isError ? (
                  <StatusIndicator type="error">
                    Offline (start FastAPI on port 8000)
                  </StatusIndicator>
                ) : (
                  <StatusIndicator type="success">
                    Connected ({data?.status.toUpperCase()})
                  </StatusIndicator>
                ),
              },
              {
                label: "Database engine",
                value: data ? (
                  <StatusIndicator type="success">
                    SQLite ({data.database})
                  </StatusIndicator>
                ) : (
                  <StatusIndicator type="pending">Pending</StatusIndicator>
                ),
              },
              {
                label: "Service scope",
                value: "Global",
              },
            ]}
          />
        </Container>
      </SpaceBetween>
    </ConsoleShell>
  );
}
