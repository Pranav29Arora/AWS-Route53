"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import Container from "@cloudscape-design/components/container";
import ExpandableSection from "@cloudscape-design/components/expandable-section";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import Pagination from "@cloudscape-design/components/pagination";
import SpaceBetween from "@cloudscape-design/components/space-between";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import Table from "@cloudscape-design/components/table";
import TextFilter from "@cloudscape-design/components/text-filter";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ConsoleShell,
  useConsoleTools,
} from "@/components/layout/ConsoleShell";
import { useNotifications } from "@/providers/NotificationProvider";

function RegionBanner() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <Alert
      type="info"
      dismissible
      onDismiss={() => setVisible(false)}
      header="You are signed in to the following Region: us-east-1 (N. Virginia)"
    >
      To change your Region, use the Region selector in the upper-right corner.
    </Alert>
  );
}

function ResolverContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view") ?? "global";
  const { openTools } = useConsoleTools();
  const { notify } = useNotifications();
  const [filterText, setFilterText] = useState("");

  const notifyDemo = (title: string) => {
    notify({
      type: "info",
      header: `${title} (Demo)`,
      content:
        "Route 53 Resolver resources are simulated for AWS Console UI parity in this local clone.",
    });
  };

  if (view === "vpcs") {
    return (
      <SpaceBetween size="m">
        <RegionBanner />
        <Table
          header={
            <Header
              variant="h1"
              counter="(1)"
              info={<Link variant="info" onFollow={openTools}>Info</Link>}
              actions={
                <Button
                  iconName="refresh"
                  ariaLabel="Refresh VPCs"
                  onClick={() => notifyDemo("VPCs refreshed")}
                />
              }
            >
              VPCs
            </Header>
          }
          filter={
            <TextFilter
              filteringText={filterText}
              filteringPlaceholder="Search"
              filteringAriaLabel="Search VPCs"
              onChange={({ detail }) => setFilterText(detail.filteringText)}
            />
          }
          pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
          columnDefinitions={[
            {
              id: "id",
              header: "ID",
              sortingField: "id",
              cell: (item) => (
                <Link href="#vpc" onFollow={(e) => { e.preventDefault(); notifyDemo(item.id); }}>
                  {item.id}
                </Link>
              ),
            },
            { id: "name", header: "Name", sortingField: "name", cell: (item) => item.name },
            { id: "rules", header: "Rules", sortingField: "rules", cell: (item) => item.rules },
            { id: "outbound", header: "Outbound endpoints", sortingField: "outbound", cell: (item) => item.outbound },
            { id: "inbound", header: "Inbound endpoints", sortingField: "inbound", cell: (item) => item.inbound },
            { id: "qlStatus", header: "Query logging status", sortingField: "qlStatus", cell: (item) => item.qlStatus },
            { id: "qlConfigs", header: "Query logging configs", sortingField: "qlConfigs", cell: (item) => item.qlConfigs },
            { id: "fwGroups", header: "DNS Firewall rule groups", sortingField: "fwGroups", cell: (item) => item.fwGroups },
            {
              id: "failOpen",
              header: "DNS Firewall fail open",
              sortingField: "failOpen",
              cell: (item) => <StatusIndicator type="stopped">{item.failOpen}</StatusIndicator>,
            },
          ]}
          items={[
            {
              id: "vpc-091fe1c2e35cd4aa0",
              name: "-",
              rules: 1,
              outbound: 0,
              inbound: 0,
              qlStatus: "Not set",
              qlConfigs: 0,
              fwGroups: 0,
              failOpen: "Disabled",
            },
          ]}
        />
      </SpaceBetween>
    );
  }

  if (view === "inbound" || view === "outbound") {
    const isInbound = view === "inbound";
    const title = isInbound ? "Inbound endpoints" : "Outbound endpoints";
    const cta = isInbound ? "Create inbound endpoint" : "Create outbound endpoint";
    return (
      <SpaceBetween size="m">
        <RegionBanner />
        <Table
          header={
            <Header
              variant="h1"
              counter="(0)"
              info={<Link variant="info" onFollow={openTools}>Info</Link>}
              actions={
                <SpaceBetween direction="horizontal" size="xs">
                  <Button disabled>View details</Button>
                  <Button disabled>Edit</Button>
                  <Button disabled>Delete</Button>
                  <Button variant="primary" onClick={() => notifyDemo(cta)}>
                    {cta}
                  </Button>
                </SpaceBetween>
              }
            >
              {title}
            </Header>
          }
          filter={
            <TextFilter
              filteringText={filterText}
              filteringPlaceholder="Find resource"
              filteringAriaLabel={`Find ${title}`}
              onChange={({ detail }) => setFilterText(detail.filteringText)}
            />
          }
          pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
          columnDefinitions={[
            { id: "id", header: "ID", sortingField: "id", cell: () => "-" },
            { id: "name", header: "Name", sortingField: "name", cell: () => "-" },
            { id: "status", header: "Status", sortingField: "status", cell: () => "-" },
            { id: "vpc", header: "Host VPC", sortingField: "vpc", cell: () => "-" },
            { id: "ips", header: "IP addresses", sortingField: "ips", cell: () => "-" },
            ...(!isInbound
              ? [{ id: "rules", header: "Rules", sortingField: "rules", cell: () => "-" }]
              : []),
            { id: "type", header: "Resolver Endpoint Type", sortingField: "type", cell: () => "-" },
            { id: "protocols", header: "Transmission protocols", sortingField: "protocols", cell: () => "-" },
          ]}
          items={[]}
          empty={
            <Box textAlign="center" color="inherit">
              <SpaceBetween size="s">
                <Box variant="strong">No resources</Box>
                <Box color="text-body-secondary">You don&apos;t have any resources.</Box>
                <Button onClick={() => notifyDemo(cta)}>{cta}</Button>
              </SpaceBetween>
            </Box>
          }
        />
      </SpaceBetween>
    );
  }

  if (view === "rules") {
    return (
      <SpaceBetween size="m">
        <RegionBanner />
        <Table
          header={
            <Header
              variant="h1"
              counter="(1)"
              info={<Link variant="info" onFollow={openTools}>Info</Link>}
              actions={
                <SpaceBetween direction="horizontal" size="xs">
                  <Button disabled>Details</Button>
                  <Button disabled>Edit</Button>
                  <Button disabled>Delete</Button>
                  <Button variant="primary" onClick={() => notifyDemo("Create rule")}>
                    Create rule
                  </Button>
                </SpaceBetween>
              }
            >
              Rules
            </Header>
          }
          filter={
            <TextFilter
              filteringText={filterText}
              filteringPlaceholder="Find resource"
              filteringAriaLabel="Find rule"
              onChange={({ detail }) => setFilterText(detail.filteringText)}
            />
          }
          pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
          selectionType="single"
          selectedItems={[]}
          columnDefinitions={[
            {
              id: "name",
              header: "Name",
              sortingField: "name",
              cell: (item) => (
                <Link href="#rule" onFollow={(e) => { e.preventDefault(); notifyDemo(item.name); }}>
                  {item.name}
                </Link>
              ),
            },
            { id: "id", header: "ID", sortingField: "id", cell: (item) => item.id },
            {
              id: "status",
              header: "Status",
              sortingField: "status",
              cell: (item) => <StatusIndicator type="success">{item.status}</StatusIndicator>,
            },
            { id: "outbound", header: "Outbound endpoint", sortingField: "outbound", cell: (item) => item.outbound },
            { id: "type", header: "Type", sortingField: "type", cell: (item) => item.type },
            { id: "sharing", header: "Sharing status", sortingField: "sharing", cell: (item) => item.sharing },
            { id: "owner", header: "Owner", sortingField: "owner", cell: (item) => item.owner },
            { id: "domain", header: "Domain name", sortingField: "domain", cell: (item) => item.domain },
            { id: "assoc", header: "Associations", sortingField: "assoc", cell: (item) => item.assoc },
          ]}
          items={[
            {
              name: "Internet Resolver",
              id: "rslvr-autodefined-rr-internet-resolver",
              status: "Complete",
              outbound: "-",
              type: "Recursive",
              sharing: "Not shared",
              owner: "Route 53 Resolver",
              domain: ".",
              assoc: 1,
            },
          ]}
        />
      </SpaceBetween>
    );
  }

  if (view === "query-logging") {
    return (
      <SpaceBetween size="m">
        <RegionBanner />
        <Table
          header={
            <Header
              variant="h1"
              counter="(0)"
              info={<Link variant="info" onFollow={openTools}>Info</Link>}
              actions={
                <SpaceBetween direction="horizontal" size="xs">
                  <Button iconName="refresh" ariaLabel="Refresh query logging" onClick={() => notifyDemo("Query logging refreshed")} />
                  <Button disabled>View details</Button>
                  <Button disabled>Delete</Button>
                  <Button variant="primary" onClick={() => notifyDemo("Configure query logging")}>
                    Configure query logging
                  </Button>
                </SpaceBetween>
              }
            >
              Query logging configurations
            </Header>
          }
          filter={
            <TextFilter
              filteringText={filterText}
              filteringPlaceholder="Search"
              filteringAriaLabel="Search query logging configurations"
              onChange={({ detail }) => setFilterText(detail.filteringText)}
            />
          }
          pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
          columnDefinitions={[
            { id: "name", header: "Name", sortingField: "name", cell: () => "-" },
            { id: "id", header: "ID", sortingField: "id", cell: () => "-" },
            { id: "status", header: "Status", sortingField: "status", cell: () => "-" },
            { id: "destType", header: "Destination type", sortingField: "destType", cell: () => "-" },
            { id: "destArn", header: "Destination ARN", sortingField: "destArn", cell: () => "-" },
            { id: "vpcCount", header: "VPC count", sortingField: "vpcCount", cell: () => "-" },
            { id: "sharing", header: "Sharing status", sortingField: "sharing", cell: () => "-" },
            { id: "created", header: "Creation time (UTC)", sortingField: "created", cell: () => "-" },
          ]}
          items={[]}
          empty={
            <Box textAlign="center" color="inherit">
              <SpaceBetween size="s">
                <Box variant="strong">No configurations</Box>
                <Box color="text-body-secondary">You don&apos;t have any configurations</Box>
                <Button onClick={() => notifyDemo("Configure query logging")}>
                  Configure query logging
                </Button>
              </SpaceBetween>
            </Box>
          }
        />
      </SpaceBetween>
    );
  }

  if (view === "outposts") {
    return (
      <SpaceBetween size="m">
        <RegionBanner />
        <Table
          header={
            <Header
              variant="h1"
              counter="0"
              info={<Link variant="info" onFollow={openTools}>Info</Link>}
              actions={
                <SpaceBetween direction="horizontal" size="xs">
                  <Button disabled>View details</Button>
                  <Button disabled>Edit</Button>
                  <Button disabled>Delete</Button>
                  <Button variant="primary" onClick={() => notifyDemo("Create Resolver")}>
                    Create Resolver
                  </Button>
                </SpaceBetween>
              }
            >
              Resolver on Outpost
            </Header>
          }
          filter={
            <TextFilter
              filteringText={filterText}
              filteringPlaceholder="Find resource"
              filteringAriaLabel="Find Outpost Resolver"
              onChange={({ detail }) => setFilterText(detail.filteringText)}
            />
          }
          pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
          columnDefinitions={[
            { id: "id", header: "Resolver ID", sortingField: "id", cell: () => "-" },
            { id: "name", header: "Name", sortingField: "name", cell: () => "-" },
            { id: "outpostId", header: "Outpost ID", sortingField: "outpostId", cell: () => "-" },
            { id: "gen", header: "Outpost generation", sortingField: "gen", cell: () => "-" },
            { id: "count", header: "Instance count", sortingField: "count", cell: () => "-" },
            { id: "status", header: "Status", sortingField: "status", cell: () => "-" },
            { id: "epCount", header: "Endpoint count", sortingField: "epCount", cell: () => "-" },
            { id: "type", header: "Type", sortingField: "type", cell: () => "-" },
          ]}
          items={[]}
          empty={
            <Box textAlign="center" color="inherit">
              <SpaceBetween size="s">
                <Box variant="strong">No resources</Box>
                <Box color="text-body-secondary">You don&apos;t have any resources.</Box>
                <Button onClick={() => notifyDemo("Create Resolver")}>
                  Create Resolver
                </Button>
              </SpaceBetween>
            </Box>
          }
        />
      </SpaceBetween>
    );
  }

  if (view === "shared") {
    return (
      <Table
        header={
          <Header
            variant="h1"
            counter="(0)"
            description="DNS views that have been shared with your account through AWS Resource Access Manager (RAM)."
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button
                  iconName="refresh"
                  ariaLabel="Refresh shared DNS views"
                  onClick={() => notifyDemo("Shared DNS views refreshed")}
                />
                <Button disabled>View details</Button>
              </SpaceBetween>
            }
          >
            Shared DNS views
          </Header>
        }
        filter={
          <TextFilter
            filteringText={filterText}
            filteringPlaceholder="Find shared DNS views"
            filteringAriaLabel="Find shared DNS views"
            onChange={({ detail }) => setFilterText(detail.filteringText)}
          />
        }
        pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
        columnDefinitions={[
          { id: "name", header: "DNS view name", sortingField: "name", cell: () => "-" },
          { id: "id", header: "DNS view ID", sortingField: "id", cell: () => "-" },
          { id: "status", header: "Status", sortingField: "status", cell: () => "-" },
          { id: "desc", header: "Description", sortingField: "desc", cell: () => "-" },
          { id: "dnssec", header: "DNSSEC validation", sortingField: "dnssec", cell: () => "-" },
          { id: "edns", header: "EDNS client subnet", sortingField: "edns", cell: () => "-" },
          { id: "fw", header: "Firewall rules", sortingField: "fw", cell: () => "-" },
        ]}
        items={[]}
        empty={
          <Box textAlign="center" color="text-body-secondary">
            <b>No shared DNS views</b>
          </Box>
        }
      />
    );
  }

  return (
    <SpaceBetween size="m">
      <Container>
        <ExpandableSection
          defaultExpanded
          headerText="Getting started with global resolver"
        >
          <SpaceBetween size="m">
            <ColumnLayout columns={3} variant="text-grid">
              <SpaceBetween size="xs">
                <Box variant="h3">Step 1: Create global resolver</Box>
                <Box color="text-body-secondary">
                  Create a global resolver instance in your preferred AWS
                  Region, with recommended security settings.
                </Box>
              </SpaceBetween>
              <SpaceBetween size="xs">
                <Box variant="h3">Step 2: Specify access rules</Box>
                <Box color="text-body-secondary">
                  Create DNS views and specify access sources, access tokens,
                  and DNS Firewall rules to manage DNS queries and define how
                  to filter DNS network traffic.
                </Box>
              </SpaceBetween>
              <SpaceBetween size="xs">
                <Box variant="h3">Step 3: Configure DNS filtering</Box>
                <Box color="text-body-secondary">
                  Set up security policies and domain lists to block malicious
                  domains and control DNS resolution for your organization.
                </Box>
              </SpaceBetween>
            </ColumnLayout>
            <Box textAlign="right" fontSize="body-s">
              Learn more at{" "}
              <Link href="/" onFollow={(e) => { e.preventDefault(); notifyDemo("Global Resolver homepage"); }}>
                Global Resolver homepage
              </Link>
            </Box>
          </SpaceBetween>
        </ExpandableSection>
      </Container>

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
            description="Global resolver allows you to securely resolve domains for your public applications on the internet and in Route 53 private hosted zones."
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button
                  iconName="refresh"
                  ariaLabel="Refresh global resolvers"
                  onClick={() => notifyDemo("Global resolvers refreshed")}
                />
                <Button disabled>Edit</Button>
                <Button disabled>Delete</Button>
                <Button
                  variant="primary"
                  onClick={() => notifyDemo("Create global resolver")}
                >
                  Create global resolver
                </Button>
              </SpaceBetween>
            }
          >
            Global resolvers
          </Header>
        }
        filter={
          <TextFilter
            filteringText={filterText}
            filteringPlaceholder="Find global resolvers"
            filteringAriaLabel="Find global resolvers"
            onChange={({ detail }) => setFilterText(detail.filteringText)}
          />
        }
        pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
        columnDefinitions={[
          { id: "name", header: "Resolver name", sortingField: "name", cell: () => "-" },
          { id: "id", header: "Resolver ID", cell: () => "-" },
          { id: "status", header: "Status", sortingField: "status", cell: () => "-" },
          { id: "desc", header: "Description", cell: () => "-" },
          { id: "obs", header: "Observability", sortingField: "obs", cell: () => "-" },
          { id: "regions", header: "Regions", cell: () => "-" },
          { id: "scheme", header: "Scheme", cell: () => "-" },
          { id: "ipv4", header: "IPv4 addresses", cell: () => "-" },
          { id: "ipv6", header: "IPv6 addresses", cell: () => "-" },
        ]}
        items={[]}
        empty={
          <Box margin={{ vertical: "xs" }} textAlign="center" color="inherit">
            <SpaceBetween size="m">
              <Box variant="p" color="text-body-secondary">
                No global resolvers found
              </Box>
              <Button onClick={() => notifyDemo("Create global resolver")}>
                Create global resolver
              </Button>
            </SpaceBetween>
          </Box>
        }
      />
    </SpaceBetween>
  );
}

export default function ResolverPage() {
  return (
    <ConsoleShell
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Resolver", href: "/resolver?view=vpcs" },
      ]}
    >
      <Suspense fallback={null}>
        <ResolverContent />
      </Suspense>
    </ConsoleShell>
  );
}
