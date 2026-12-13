"use client";

import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import Pagination from "@cloudscape-design/components/pagination";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Table from "@cloudscape-design/components/table";
import TextFilter from "@cloudscape-design/components/text-filter";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ConsoleShell,
  useConsoleTools,
} from "@/components/layout/ConsoleShell";
import { useNotifications } from "@/providers/NotificationProvider";

function TrafficPoliciesContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view") ?? "policies";
  const { openTools } = useConsoleTools();
  const { notify } = useNotifications();
  const [filterText, setFilterText] = useState("");

  const notifyDemo = (title: string) => {
    notify({
      type: "info",
      header: `${title} (Demo)`,
      content:
        "CIDR collections, Traffic policies, and Policy records are simulated for AWS Console UI parity.",
    });
  };

  if (view === "cidr") {
    return (
      <Table
        header={
          <Header
            variant="h1"
            counter="(0)"
            info={<Link variant="info" onFollow={openTools}>Info</Link>}
            description="A CIDR collection contains locations that hold IP address ranges in CIDR notation."
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button disabled>View details</Button>
                <Button disabled>Delete</Button>
                <Button
                  variant="primary"
                  onClick={() => notifyDemo("Create CIDR collection")}
                >
                  Create CIDR collection
                </Button>
              </SpaceBetween>
            }
          >
            CIDR collections
          </Header>
        }
        filter={
          <TextFilter
            filteringText={filterText}
            filteringPlaceholder="Filter CIDR collections"
            filteringAriaLabel="Filter CIDR collections"
            onChange={({ detail }) => setFilterText(detail.filteringText)}
          />
        }
        pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
        columnDefinitions={[
          { id: "name", header: "Collection name", sortingField: "name", cell: () => "-" },
          { id: "arn", header: "ARN", sortingField: "arn", cell: () => "-" },
        ]}
        items={[]}
        empty={
          <Box textAlign="center" color="inherit">
            <SpaceBetween size="s">
              <Box variant="strong">No collections</Box>
              <Button onClick={() => notifyDemo("Create CIDR collection")}>
                Create CIDR collection
              </Button>
            </SpaceBetween>
          </Box>
        }
      />
    );
  }

  if (view === "records") {
    return (
      <Table
        header={
          <Header
            variant="h1"
            counter="(0)"
            info={<Link variant="info" onFollow={openTools}>Info</Link>}
            description="Records associated with a hosted zone in the current AWS account."
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button
                  iconName="refresh"
                  ariaLabel="Refresh policy records"
                  onClick={() => notifyDemo("Policy records refreshed")}
                />
                <Button disabled>Edit</Button>
                <Button disabled>Delete</Button>
                <Button
                  variant="primary"
                  onClick={() => notifyDemo("Create policy records")}
                >
                  Create policy records
                </Button>
              </SpaceBetween>
            }
          >
            Policy records
          </Header>
        }
        filter={
          <TextFilter
            filteringText={filterText}
            filteringPlaceholder="Search for a policy record"
            filteringAriaLabel="Search for a policy record"
            onChange={({ detail }) => setFilterText(detail.filteringText)}
          />
        }
        pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
        selectionType="single"
        selectedItems={[]}
        columnDefinitions={[
          { id: "dnsName", header: "DNS name", sortingField: "dnsName", cell: () => "-" },
          { id: "status", header: "Status", sortingField: "status", cell: () => "-" },
          { id: "dnsType", header: "DNS type", sortingField: "dnsType", cell: () => "-" },
          { id: "policy", header: "Traffic policy", sortingField: "policy", cell: () => "-" },
          { id: "version", header: "Version", sortingField: "version", cell: () => "-" },
          { id: "vdesc", header: "Version description", cell: () => "-" },
          { id: "ttl", header: "TTL (in seconds)", sortingField: "ttl", cell: () => "-" },
          { id: "zoneId", header: "Hosted zone ID", cell: () => "-" },
        ]}
        items={[]}
        empty={
          <Box textAlign="center" color="inherit">
            <SpaceBetween size="s">
              <Box color="text-body-secondary">No policy records</Box>
              <Button onClick={() => notifyDemo("Create policy records")}>
                Create policy records
              </Button>
            </SpaceBetween>
          </Box>
        }
      />
    );
  }

  return (
    <Table
      header={
        <Header
          variant="h1"
          counter="(0)"
          info={<Link variant="info" onFollow={openTools}>Info</Link>}
          description="Create sophisticated routing configurations for your resources using existing routing types."
          actions={
            <SpaceBetween direction="horizontal" size="xs">
              <Button disabled>Delete traffic policy</Button>
              <Button disabled>Create policy records</Button>
              <Button
                variant="primary"
                onClick={() => notifyDemo("Create traffic policy")}
              >
                Create traffic policy
              </Button>
            </SpaceBetween>
          }
        >
          Traffic policies
        </Header>
      }
      filter={
        <TextFilter
          filteringText={filterText}
          filteringPlaceholder="Search for a traffic policy"
          filteringAriaLabel="Search for a traffic policy"
          onChange={({ detail }) => setFilterText(detail.filteringText)}
        />
      }
      pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
      columnDefinitions={[
        { id: "name", header: "Name", sortingField: "name", cell: () => "-" },
        { id: "versions", header: "Number of versions", sortingField: "versions", cell: () => "-" },
      ]}
      items={[]}
      empty={
        <Box textAlign="center" color="inherit">
          <SpaceBetween size="s">
            <Box color="text-body-secondary">No traffic policies</Box>
            <Button onClick={() => notifyDemo("Create traffic policy")}>
              Create traffic policy
            </Button>
          </SpaceBetween>
        </Box>
      }
    />
  );
}

export default function TrafficPoliciesPage() {
  return (
    <ConsoleShell
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Traffic policies", href: "/traffic-policies" },
      ]}
    >
      <Suspense fallback={null}>
        <TrafficPoliciesContent />
      </Suspense>
    </ConsoleShell>
  );
}
