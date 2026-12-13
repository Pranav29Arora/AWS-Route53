"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ButtonDropdown from "@cloudscape-design/components/button-dropdown";
import Header from "@cloudscape-design/components/header";
import Input from "@cloudscape-design/components/input";
import Link from "@cloudscape-design/components/link";
import Pagination from "@cloudscape-design/components/pagination";
import Select from "@cloudscape-design/components/select";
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

function DomainsContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view") ?? "registered";
  const { openTools } = useConsoleTools();
  const { notify } = useNotifications();
  const [filterText, setFilterText] = useState("");
  const [bannerVisible, setBannerVisible] = useState(true);
  const [statusOpt, setStatusOpt] = useState({ label: "Any Status", value: "" });
  const [typeOpt, setTypeOpt] = useState({ label: "Any Type", value: "" });

  const notifyDemo = (title: string) => {
    notify({
      type: "info",
      header: `${title} (Demo)`,
      content:
        "Domain registration and operation requests are simulated for AWS Console UI parity.",
    });
  };

  if (view === "requests") {
    return (
      <Table
        header={
          <Header
            variant="h1"
            info={<Link variant="info" onFollow={openTools}>Info</Link>}
            actions={
              <ButtonDropdown
                disabled
                items={[{ id: "cancel", text: "Cancel request" }]}
              >
                Actions
              </ButtonDropdown>
            }
          >
            Requests
          </Header>
        }
        filter={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Filter submitted
              </div>
              <Input
                value={filterText}
                placeholder="Filter by time range"
                onChange={({ detail }) => setFilterText(detail.value)}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Filter status
              </div>
              <Select
                selectedOption={statusOpt}
                options={[
                  { label: "Any Status", value: "" },
                  { label: "Successful", value: "SUCCESSFUL" },
                  { label: "In progress", value: "IN_PROGRESS" },
                ]}
                onChange={({ detail }) =>
                  setStatusOpt({
                    label: detail.selectedOption.label ?? "Any Status",
                    value: detail.selectedOption.value ?? "",
                  })
                }
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Filter type
              </div>
              <Select
                selectedOption={typeOpt}
                options={[
                  { label: "Any Type", value: "" },
                  { label: "Register domain", value: "REGISTER" },
                  { label: "Transfer domain", value: "TRANSFER" },
                ]}
                onChange={({ detail }) =>
                  setTypeOpt({
                    label: detail.selectedOption.label ?? "Any Type",
                    value: detail.selectedOption.value ?? "",
                  })
                }
              />
            </div>
          </div>
        }
        pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
        columnDefinitions={[
          { id: "opId", header: "Operation ID", cell: () => "-" },
          { id: "domain", header: "Domain name", cell: () => "-" },
          { id: "msg", header: "Message", cell: () => "-" },
          { id: "status", header: "Status", cell: () => "-" },
          { id: "type", header: "Type", cell: () => "-" },
          { id: "submitted", header: "Submitted", sortingField: "submitted", cell: () => "-" },
        ]}
        items={[]}
        empty={
          <Box textAlign="center" color="text-body-secondary">
            No requests to display.
          </Box>
        }
      />
    );
  }

  return (
    <SpaceBetween size="m">
      {bannerVisible && (
        <Alert
          type="info"
          dismissible
          onDismiss={() => setBannerVisible(false)}
          header="Premium domains now available in Amazon Route 53"
          action={
            <Button onClick={() => notifyDemo("Search for a premium domain")}>
              Search for a premium domain
            </Button>
          }
        >
          You can now register, transfer, and renew premium domains. Search for
          a premium domain to get started.
        </Alert>
      )}

      <Table
        header={
          <Header
            variant="h1"
            info={<Link variant="info" onFollow={openTools}>Info</Link>}
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button iconName="download" onClick={() => notifyDemo("Download billing report")}>
                  Download billing report
                </Button>
                <Button onClick={() => notifyDemo("Restore domain")}>
                  Restore domain
                </Button>
                <ButtonDropdown
                  items={[
                    { id: "transfer-single", text: "Transfer domain to Route 53" },
                    { id: "transfer-bulk", text: "Bulk transfer domains" },
                  ]}
                  onItemClick={() => notifyDemo("Transfer in")}
                >
                  Transfer in
                </ButtonDropdown>
                <Button variant="primary" onClick={() => notifyDemo("Register domains")}>
                  Register domains
                </Button>
              </SpaceBetween>
            }
          >
            Registered domains
          </Header>
        }
        filter={
          <TextFilter
            filteringText={filterText}
            filteringPlaceholder="Filter domains by name"
            filteringAriaLabel="Filter domains by name"
            onChange={({ detail }) => setFilterText(detail.filteringText)}
          />
        }
        pagination={<Pagination currentPageIndex={1} pagesCount={1} />}
        columnDefinitions={[
          { id: "domain", header: "Domain name", sortingField: "domain", cell: () => "-" },
          { id: "exp", header: "Expiration date", sortingField: "exp", cell: () => "-" },
          { id: "renew", header: "Auto-renew", cell: () => "-" },
          { id: "lock", header: "Transfer lock", cell: () => "-" },
        ]}
        items={[]}
        empty={
          <Box textAlign="center" color="text-body-secondary">
            No domains to display.
          </Box>
        }
      />
    </SpaceBetween>
  );
}

export default function DomainsPage() {
  return (
    <ConsoleShell
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Registered domains", href: "/domains?view=registered" },
      ]}
    >
      <Suspense fallback={null}>
        <DomainsContent />
      </Suspense>
    </ConsoleShell>
  );
}
