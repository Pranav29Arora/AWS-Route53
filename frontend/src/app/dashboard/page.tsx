"use client";

import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import Container from "@cloudscape-design/components/container";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import HelpPanel from "@cloudscape-design/components/help-panel";
import Icon from "@cloudscape-design/components/icon";
import Input from "@cloudscape-design/components/input";
import Link from "@cloudscape-design/components/link";
import Pagination from "@cloudscape-design/components/pagination";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Table from "@cloudscape-design/components/table";
import TextFilter from "@cloudscape-design/components/text-filter";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ConsoleShell,
  useConsoleTools,
} from "@/components/layout/ConsoleShell";
import { useHealthCheck } from "@/hooks/useHealthCheck";
import { useNotifications } from "@/providers/NotificationProvider";

function DashboardContent() {
  const router = useRouter();
  const { openTools } = useConsoleTools();
  const { notify } = useNotifications();
  const { data, isLoading, isError } = useHealthCheck();

  const [domainCheck, setDomainCheck] = useState("");
  const [notifFilter, setNotifFilter] = useState("");

  const handleDomainCheck = () => {
    const cleaned = domainCheck.trim().toLowerCase();
    if (!cleaned || !cleaned.includes(".")) {
      notify({
        type: "warning",
        header: "Enter a domain name",
        content: "Enter a domain such as example.com to run a simulated availability check.",
      });
      return;
    }
    notify({
      type: "success",
      header: `${cleaned} is available (simulated)`,
      content: "Domain registration is mocked locally. Create a hosted zone to manage DNS records.",
    });
  };

  return (
    <SpaceBetween size="l">
      <Header
        variant="h1"
        info={
          <Link variant="info" onFollow={openTools}>
            Info
          </Link>
        }
      >
        Route 53 Dashboard
      </Header>

      {/* Card 1: Quick Actions 2x2 Grid matching live Route 53 Dashboard */}
      <Container>
        <ColumnLayout columns={2} variant="text-grid">
          <Box textAlign="center" padding={{ vertical: "s", horizontal: "m" }}>
            <SpaceBetween size="xs">
              <Box variant="h3" textAlign="center">
                DNS management
              </Box>
              <Box color="text-body-secondary" textAlign="center">
                A hosted zone tells Route 53 how to respond to DNS queries for a
                domain such as example.com.
              </Box>
              <div>
                <Button onClick={() => router.push("/hosted-zones/create")}>
                  Create hosted zone
                </Button>
              </div>
            </SpaceBetween>
          </Box>

          <Box textAlign="center" padding={{ vertical: "s", horizontal: "m" }}>
            <SpaceBetween size="xs">
              <Box variant="h3" textAlign="center">
                Availability monitoring
              </Box>
              <Box color="text-body-secondary" textAlign="center">
                Health checks monitor your applications and web resources, and
                direct DNS queries to healthy resources.
              </Box>
              <div>
                <Button onClick={() => router.push("/health-checks")}>
                  Create health check
                </Button>
              </div>
            </SpaceBetween>
          </Box>

          <Box textAlign="center" padding={{ vertical: "s", horizontal: "m" }}>
            <SpaceBetween size="xs">
              <Box variant="h3" textAlign="center">
                Traffic management
              </Box>
              <Box color="text-body-secondary" textAlign="center">
                A visual tool that lets you easily create policies for multiple
                endpoints in complex configurations.
              </Box>
              <div>
                <Button onClick={() => router.push("/traffic-policies")}>
                  Create policy
                </Button>
              </div>
            </SpaceBetween>
          </Box>

          <Box textAlign="center" padding={{ vertical: "s", horizontal: "m" }}>
            <SpaceBetween size="xs">
              <Box variant="h3" textAlign="center">
                Domain registration
              </Box>
              <Box color="text-body-secondary" textAlign="center">
                A domain is the name, such as example.com, that your users use to
                access your application.
              </Box>
              <div>
                <Button onClick={() => router.push("/hosted-zones")}>
                  Register domain
                </Button>
              </div>
            </SpaceBetween>
          </Box>
        </ColumnLayout>
      </Container>

      {/* Card 2: Register domain */}
      <Container
        header={
          <Header
            variant="h2"
            description="Find and register an available domain, or transfer your existing domains to Route 53."
          >
            Register domain
          </Header>
        }
      >
        <SpaceBetween size="s">
          <FormField
            stretch
            constraintText="Each label (each part between dots) can be up to 63 characters long and must start with a-z or 0-9. Maximum length: 255 characters, including dots. Valid characters: a-z, 0-9, and - (hyphen)"
          >
            <Input
              value={domainCheck}
              placeholder="Enter a domain name"
              onChange={({ detail }) => setDomainCheck(detail.value)}
            />
          </FormField>
          <div>
            <Button onClick={handleDomainCheck}>Check</Button>
          </div>
        </SpaceBetween>
      </Container>

      {/* Card 3: Notifications table */}
      <Table
        header={
          <Header
            variant="h2"
            actions={
              <Button
                iconName="refresh"
                ariaLabel="Refresh notifications"
                onClick={() =>
                  notify({
                    type: "info",
                    header: "Notifications refreshed",
                    content: "No pending domain or zone notifications.",
                  })
                }
              />
            }
          >
            Notifications
          </Header>
        }
        filter={
          <TextFilter
            filteringText={notifFilter}
            filteringPlaceholder="Filter notifications"
            filteringAriaLabel="Filter notifications"
            onChange={({ detail }) => setNotifFilter(detail.filteringText)}
          />
        }
        pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
        columnDefinitions={[
          { id: "resource", header: "Resource", cell: () => "-" },
          { id: "status", header: "Status", cell: () => "-" },
          { id: "updated", header: "Last update", cell: () => "-" },
        ]}
        items={[]}
        empty={
          <Box textAlign="center" color="inherit">
            <b>No notifications to display</b>
          </Box>
        }
      />

      {/* Card 4: More resources (full-width stacked list matching live Route 53 Dashboard) */}
      <Container
        header={
          <Header variant="h2">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span>More resources</span>
              <Icon name="external" size="small" />
            </span>
          </Header>
        }
      >
        <div>
          {[
            { label: "Documentation", href: "/#how-it-works" },
            { label: "API reference", href: "/#how-it-works" },
            { label: "FAQs", href: "/#get-started" },
            { label: "Forum - DNS and health checks", href: "/health-checks" },
            { label: "Forum - Domain name registration", href: "/hosted-zones" },
            { label: "Request a limit increase", href: "/hosted-zones" },
          ].map((item, index, arr) => (
            <div
              key={item.label}
              style={{
                padding: "10px 0",
                borderBottom:
                  index < arr.length - 1 ? "1px solid #e7e4dc" : "none",
              }}
            >
              <Link
                href={item.href}
                onFollow={(e) => {
                  e.preventDefault();
                  router.push(item.href);
                }}
              >
                <span style={{ color: "#201e1b", textDecoration: "underline", textUnderlineOffset: "3px" }}>
                  {item.label}
                </span>
              </Link>
            </div>
          ))}
        </div>
      </Container>

      {/* Card 5: Service health (full-width matching live Route 53 Dashboard) */}
      <Container header={<Header variant="h2">Service health</Header>}>
        <Box variant="p">
          To view the current status of Route 53, see the{" "}
          <Link
            external
            href="#service-health"
            onFollow={(e) => {
              e.preventDefault();
              notify({
                type: isError ? "error" : "success",
                header: "AWS Service Health Dashboard (Local Sandbox)",
                content: isLoading
                  ? "Checking FastAPI & SQLite backend status..."
                  : isError
                    ? "Backend API is currently offline."
                    : `Backend API: ${data?.status.toUpperCase()} • Storage: ${data?.database ?? "SQLite"}`,
              });
            }}
          >
            AWS Service Health Dashboard
          </Link>
          .
        </Box>
      </Container>
    </SpaceBetween>
  );
}

export default function DashboardPage() {
  return (
    <ConsoleShell
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Dashboard", href: "/dashboard" },
      ]}
      tools={
        <HelpPanel
          header={<h2>Dashboard</h2>}
          footer={
            <div>
              <h3>
                Learn more{" "}
                <span aria-hidden="true">&#8599;</span>
              </h3>
              <ul>
                <li>
                  <Link external href="/#how-it-works">
                    Configuring Amazon Route 53 as your DNS service
                  </Link>
                </li>
                <li>
                  <Link external href="/#use-cases">
                    Using traffic flow to route DNS traffic
                  </Link>
                </li>
                <li>
                  <Link external href="/health-checks">
                    Creating Amazon Route 53 health checks and configuring DNS failover
                  </Link>
                </li>
                <li>
                  <Link external href="/hosted-zones">
                    Registering domain names using Amazon Route 53
                  </Link>
                </li>
              </ul>
            </div>
          }
        >
          <SpaceBetween size="s">
            <Box variant="p">
              The Route 53 dashboard includes the following information:
            </Box>
            <ul>
              <li>
                <strong>DNS management:</strong> If you&apos;re using Route 53
                as a DNS service, this lists the number of hosted zones that you
                created using the current AWS account, if any.
              </li>
              <li>
                <strong>Traffic management:</strong> If you&apos;re using Route
                53 traffic flow, this lists the number of traffic policy records
                that you created using the current AWS account.
              </li>
              <li>
                <strong>Availability monitoring:</strong> If you&apos;re using
                Route 53 health checking to monitor the health status of your
                resources, this lists the number of health checks that you
                created using the current AWS account.
              </li>
              <li>
                <strong>Domain registration:</strong> If you registered any
                domains using Route 53, this lists the number of domains that
                you registered using the current AWS account.
              </li>
            </ul>
            <Box variant="h4">Register domain</Box>
            <Box variant="p">
              To register a domain name, enter the name and choose{" "}
              <strong>Check</strong> to see whether the domain name is
              available.
            </Box>
            <Box variant="h4">Notifications</Box>
            <Box variant="p">
              The <strong>Notifications</strong> table lists the status of any
              domain registrations that require attention.
            </Box>
          </SpaceBetween>
        </HelpPanel>
      }
    >
      <DashboardContent />
    </ConsoleShell>
  );
}
