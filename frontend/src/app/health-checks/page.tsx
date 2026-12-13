"use client";

import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Container from "@cloudscape-design/components/container";
import ExpandableSection from "@cloudscape-design/components/expandable-section";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import Pagination from "@cloudscape-design/components/pagination";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Table from "@cloudscape-design/components/table";
import Tabs from "@cloudscape-design/components/tabs";
import TextFilter from "@cloudscape-design/components/text-filter";
import { useState } from "react";
import {
  ConsoleShell,
  useConsoleTools,
} from "@/components/layout/ConsoleShell";
import { useNotifications } from "@/providers/NotificationProvider";

function HealthChecksContent() {
  const { openTools } = useConsoleTools();
  const { notify } = useNotifications();
  const [activeTabId, setActiveTabId] = useState("health-checks");
  const [hcFilter, setHcFilter] = useState("");
  const [srcFilter, setSrcFilter] = useState("");

  const notifySimulated = (title: string) => {
    notify({
      type: "info",
      header: `${title} (Demo)`,
      content:
        "Health checks and Health check sources are simulated for AWS Console UI parity in this local Route 53 clone.",
    });
  };

  return (
    <SpaceBetween size="m">
      <Tabs
        activeTabId={activeTabId}
        onChange={({ detail }) => setActiveTabId(detail.activeTabId)}
        tabs={[
          {
            id: "health-checks",
            label: "Health checks",
            content: (
              <SpaceBetween size="m">
                <Table
                  header={
                    <Header
                      variant="h1"
                      counter="(0)"
                      info={
                        <Link variant="info" onFollow={openTools}>
                          Info
                        </Link>
                      }
                      description="Route 53 health checks monitor the health and performance of your application's servers and endpoints."
                      actions={
                        <SpaceBetween direction="horizontal" size="xs">
                          <Button
                            iconName="refresh"
                            ariaLabel="Refresh health checks"
                            onClick={() => notifySimulated("Health checks refreshed")}
                          />
                          <Button
                            variant="primary"
                            onClick={() => notifySimulated("Create health check")}
                          >
                            Create health check
                          </Button>
                        </SpaceBetween>
                      }
                    >
                      Health checks
                    </Header>
                  }
                  filter={
                    <TextFilter
                      filteringText={hcFilter}
                      filteringPlaceholder="Filter health checks"
                      filteringAriaLabel="Filter health checks"
                      onChange={({ detail }) => setHcFilter(detail.filteringText)}
                    />
                  }
                  pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
                  selectionType="single"
                  selectedItems={[]}
                  columnDefinitions={[
                    { id: "id", header: "ID", sortingField: "id", cell: () => "-" },
                    { id: "name", header: "Name", sortingField: "name", cell: () => "-" },
                    { id: "state", header: "State", sortingField: "state", cell: () => "-" },
                    { id: "resource", header: "Resource", sortingField: "resource", cell: () => "-" },
                    { id: "type", header: "Health check type", sortingField: "type", cell: () => "-" },
                    { id: "details", header: "Details", sortingField: "details", cell: () => "-" },
                    { id: "status24", header: "Status in last 24 hours", cell: () => "-" },
                    { id: "actions", header: "Actions", cell: () => "-" },
                  ]}
                  items={[]}
                  empty={
                    <Box margin={{ vertical: "xs" }} textAlign="center" color="inherit">
                      <SpaceBetween size="m">
                        <Box variant="p" color="text-body-secondary">
                          No health checks to display.
                        </Box>
                        <Button onClick={() => notifySimulated("Create health check")}>
                          Create health check
                        </Button>
                      </SpaceBetween>
                    </Box>
                  }
                />

                <Container>
                  <ExpandableSection headerText="Select a health check">
                    <Box color="text-body-secondary">
                      Select a health check above to inspect its endpoint status,
                      health checkers, and CloudWatch alarm thresholds.
                    </Box>
                  </ExpandableSection>
                </Container>
              </SpaceBetween>
            ),
          },
          {
            id: "sources",
            label: (
              <span>
                Health check sources - <em style={{ fontStyle: "italic" }}>new</em>
              </span>
            ),
            content: (
              <SpaceBetween size="m">
                <Table
                  header={
                    <Header
                      variant="h1"
                      counter="(0)"
                      info={
                        <Link variant="info" onFollow={openTools}>
                          Info
                        </Link>
                      }
                      description="A health check provides the network configurations that let Route 53 reach private endpoints in your VPC. Create one source per VPC, then use it for your private endpoint health checks."
                      actions={
                        <SpaceBetween direction="horizontal" size="xs">
                          <Button
                            iconName="refresh"
                            ariaLabel="Refresh health check sources"
                            onClick={() => notifySimulated("Health check sources refreshed")}
                          />
                          <Button disabled>Delete</Button>
                          <Button
                            variant="primary"
                            onClick={() => notifySimulated("Create health check source")}
                          >
                            Create health check source
                          </Button>
                        </SpaceBetween>
                      }
                    >
                      Health check sources
                    </Header>
                  }
                  filter={
                    <TextFilter
                      filteringText={srcFilter}
                      filteringPlaceholder="Filter health check sources"
                      filteringAriaLabel="Filter health check sources"
                      onChange={({ detail }) => setSrcFilter(detail.filteringText)}
                    />
                  }
                  pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
                  columnDefinitions={[
                    { id: "sourceId", header: "Source ID", sortingField: "sourceId", cell: () => "-" },
                    { id: "name", header: "Name", sortingField: "name", cell: () => "-" },
                    { id: "status", header: "Status", sortingField: "status", cell: () => "-" },
                    { id: "region", header: "Region", sortingField: "region", cell: () => "-" },
                    { id: "vpc", header: "VPC", sortingField: "vpc", cell: () => "-" },
                    { id: "subnets", header: "Subnets", cell: () => "-" },
                    { id: "healthChecks", header: "Health checks", cell: () => "-" },
                  ]}
                  items={[]}
                  empty={
                    <Box margin={{ vertical: "xs" }} textAlign="center" color="inherit">
                      <SpaceBetween size="m">
                        <Box variant="p" color="text-body-secondary">
                          No health check sources to display.
                        </Box>
                        <Button onClick={() => notifySimulated("Create health check source")}>
                          Create health check source
                        </Button>
                      </SpaceBetween>
                    </Box>
                  }
                />
              </SpaceBetween>
            ),
          },
        ]}
      />
    </SpaceBetween>
  );
}

export default function HealthChecksPage() {
  return (
    <ConsoleShell
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Health checks", href: "/health-checks" },
      ]}
    >
      <HealthChecksContent />
    </ConsoleShell>
  );
}
