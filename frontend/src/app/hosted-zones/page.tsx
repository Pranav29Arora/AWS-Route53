"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ButtonDropdown from "@cloudscape-design/components/button-dropdown";
import CollectionPreferences from "@cloudscape-design/components/collection-preferences";
import Header from "@cloudscape-design/components/header";
import HelpPanel from "@cloudscape-design/components/help-panel";
import Link from "@cloudscape-design/components/link";
import Pagination from "@cloudscape-design/components/pagination";
import Select, { type SelectProps } from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import Table, { type TableProps } from "@cloudscape-design/components/table";
import TextFilter from "@cloudscape-design/components/text-filter";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DeleteHostedZoneModal } from "@/components/hosted-zones/DeleteHostedZoneModal";
import { EditHostedZoneModal } from "@/components/hosted-zones/EditHostedZoneModal";
import {
  ConsoleShell,
  useConsoleTools,
} from "@/components/layout/ConsoleShell";
import { useAuth } from "@/hooks/useAuth";
import { useHostedZonesList } from "@/hooks/useHostedZones";
import { useHostedZonesTableState } from "@/providers/HostedZonesTableStateProvider";
import { useNotifications } from "@/providers/NotificationProvider";
import type { HostedZoneSortField } from "@/services/hostedZonesApi";
import type { HostedZone, ZoneType } from "@/types/hostedZone";

const ZONE_TYPE_OPTIONS: SelectProps.Option[] = [
  { label: "All types", value: "" },
  { label: "Public", value: "PUBLIC" },
  { label: "Private", value: "PRIVATE" },
];

function HostedZonesTableContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { openTools } = useConsoleTools();
  const { notify } = useNotifications();
  const {
    state,
    setSearch,
    setZoneType,
    setSorting,
    setPage,
    setPreferences,
    resetFilters,
  } = useHostedZonesTableState();

  const [selectedItems, setSelectedItems] = useState<HostedZone[]>([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const zonesQuery = useHostedZonesList({
    search: state.search,
    zone_type: state.zoneType,
    sort_by: state.sortBy,
    sort_order: state.sortDescending ? "desc" : "asc",
    page: state.page,
    page_size: state.pageSize,
  });

  const items = useMemo(
    () => zonesQuery.data?.items ?? [],
    [zonesQuery.data?.items]
  );
  const total = zonesQuery.data?.total ?? 0;
  const totalPages = Math.max(1, zonesQuery.data?.total_pages ?? 1);

  const selectedZone = useMemo(() => {
    if (selectedItems.length !== 1) return null;
    const picked = selectedItems[0];
    return items.find((z) => z.id === picked.id) ?? picked;
  }, [items, selectedItems]);

  const selectedTypeOption = useMemo(
    () =>
      ZONE_TYPE_OPTIONS.find((opt) => opt.value === state.zoneType) ??
      ZONE_TYPE_OPTIONS[0],
    [state.zoneType]
  );

  const columnDefinitions: TableProps.ColumnDefinition<HostedZone>[] = useMemo(
    () => [
      {
        id: "name",
        header: "Hosted zone name",
        sortingField: "name",
        cell: (item) => (
          <Link
            href={`/hosted-zones/${item.id}`}
            onFollow={(event) => {
              event.preventDefault();
              router.push(`/hosted-zones/${item.id}`);
            }}
          >
            {item.name}
          </Link>
        ),
        isRowHeader: true,
      },
      {
        id: "tier",
        header: "Tier",
        cell: () => "Standard",
      },
      {
        id: "zone_type",
        header: "Type",
        sortingField: "zone_type",
        cell: (item) => (
          <StatusIndicator
            type={item.zone_type === "PUBLIC" ? "success" : "info"}
          >
            {item.zone_type === "PUBLIC" ? "Public" : "Private"}
          </StatusIndicator>
        ),
      },
      {
        id: "created_by",
        header: "Created by",
        cell: () => user?.username ?? "Route 53",
      },
      {
        id: "record_count",
        header: "Record count",
        sortingField: "record_count",
        cell: (item) => item.record_count,
      },
      {
        id: "description",
        header: "Description",
        cell: (item) => item.description || "-",
      },
      {
        id: "id",
        header: "Hosted zone ID",
        cell: (item) => (
          <code className="aws-nowrap-token">{item.id}</code>
        ),
      },
      {
        id: "created_at",
        header: "Created",
        sortingField: "created_at",
        cell: (item) => new Date(item.created_at).toLocaleString(),
      },
    ],
    [router, user?.username]
  );

  const isFiltered = Boolean(state.search.trim() || state.zoneType);

  return (
    <SpaceBetween size="m">
      {zonesQuery.isError && (
        <Alert
          type="error"
          header="Unable to load hosted zones"
          action={
            <Button onClick={() => void zonesQuery.refetch()}>Retry</Button>
          }
        >
          {zonesQuery.error.message}
        </Alert>
      )}

      <Table<HostedZone>
        variant="full-page"
        stickyHeader
        trackBy="id"
        loading={zonesQuery.isLoading}
        loadingText="Loading hosted zones..."
        wrapLines={state.wrapLines}
        stripedRows={state.stripedRows}
        columnDisplay={state.contentDisplay}
        selectionType="multi"
        selectedItems={selectedItems}
        onSelectionChange={({ detail }) =>
          setSelectedItems(detail.selectedItems)
        }
        sortingColumn={{ sortingField: state.sortBy }}
        sortingDescending={state.sortDescending}
        onSortingChange={({ detail }) => {
          const field = (detail.sortingColumn.sortingField ??
            "name") as HostedZoneSortField;
          setSorting(field, Boolean(detail.isDescending));
        }}
        header={
          <Header
            variant="h1"
            counter={zonesQuery.isLoading ? undefined : `(${total})`}
            info={
              <Link variant="info" onFollow={openTools}>
                Info
              </Link>
            }
            description={
              <span>
                Automatic mode is the current search behavior optimized for
                best filter results.{" "}
                <span style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>
                  To change modes go to settings.
                </span>
              </span>
            }
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button
                  iconName="refresh"
                  ariaLabel="Refresh hosted zones"
                  loading={zonesQuery.isFetching && !zonesQuery.isLoading}
                  onClick={() => void zonesQuery.refetch()}
                />
                <Button
                  disabled={!selectedZone}
                  onClick={() => {
                    if (selectedZone) {
                      router.push(`/hosted-zones/${selectedZone.id}`);
                    }
                  }}
                >
                  View details
                </Button>
                <Button
                  disabled={!selectedZone}
                  onClick={() => setEditModalOpen(true)}
                >
                  Edit
                </Button>
                <ButtonDropdown
                  disabled={!selectedZone}
                  items={[
                    { id: "tier-standard", text: "Standard tier (Active)" },
                    { id: "tier-accelerated", text: "Accelerated (Simulated)" },
                  ]}
                  onItemClick={() =>
                    notify({
                      type: "info",
                      header: "Hosted zone tier",
                      content:
                        "Tier management is simulated for console parity with AWS Route 53.",
                    })
                  }
                >
                  Manage tier
                </ButtonDropdown>
                <Button
                  disabled={!selectedZone}
                  onClick={() => setDeleteModalOpen(true)}
                >
                  Delete
                </Button>
                <Button
                  variant="primary"
                  onClick={() => router.push("/hosted-zones/create")}
                >
                  Create hosted zone
                </Button>
              </SpaceBetween>
            }
          >
            Hosted zones
          </Header>
        }
        columnDefinitions={columnDefinitions}
        items={items}
        filter={
          <div className="aws-table-filters">
            <div className="aws-table-filters__search">
              <TextFilter
                filteringText={state.search}
                filteringPlaceholder="Filter records by property or value"
                filteringAriaLabel="Filter hosted zones"
                countText={
                  state.search.trim()
                    ? `${total} match${total === 1 ? "" : "es"}`
                    : undefined
                }
                onChange={({ detail }) => {
                  setSearch(detail.filteringText);
                  setSelectedItems([]);
                }}
              />
            </div>
            <div className="aws-table-filters__select">
              <Select
                selectedOption={selectedTypeOption}
                options={ZONE_TYPE_OPTIONS}
                ariaLabel="Filter by hosted zone type"
                onChange={({ detail }) => {
                  setZoneType(
                    (detail.selectedOption.value ?? "") as ZoneType | ""
                  );
                  setSelectedItems([]);
                }}
              />
            </div>
          </div>
        }
        pagination={
          <Pagination
            currentPageIndex={state.page}
            pagesCount={totalPages}
            onChange={({ detail }) => {
              setPage(detail.currentPageIndex);
              setSelectedItems([]);
            }}
          />
        }
        preferences={
          <CollectionPreferences
            title="Preferences"
            confirmLabel="Confirm"
            cancelLabel="Cancel"
            preferences={{
              pageSize: state.pageSize,
              wrapLines: state.wrapLines,
              stripedRows: state.stripedRows,
              contentDisplay: [...state.contentDisplay],
            }}
            pageSizePreference={{
              title: "Page size",
              options: [
                { value: 10, label: "10 items" },
                { value: 30, label: "30 items" },
                { value: 50, label: "50 items" },
                { value: 100, label: "100 items" },
              ],
            }}
            wrapLinesPreference={{
              label: "Wrap lines",
              description: "Select to see all the text and wrap the lines",
            }}
            stripedRowsPreference={{
              label: "Striped rows",
              description: "Select to add alternating shaded rows",
            }}
            contentDisplayPreference={{
              title: "Column preferences",
              description: "Customize the columns visibility and order.",
              options: [
                { id: "name", label: "Hosted zone name", alwaysVisible: true },
                { id: "tier", label: "Tier" },
                { id: "zone_type", label: "Type" },
                { id: "created_by", label: "Created by" },
                { id: "record_count", label: "Record count" },
                { id: "description", label: "Description" },
                { id: "id", label: "Hosted zone ID" },
                { id: "created_at", label: "Created" },
              ],
            }}
            onConfirm={({ detail }) => {
              setPreferences({
                pageSize: detail.pageSize ?? 25,
                wrapLines: Boolean(detail.wrapLines),
                stripedRows: Boolean(detail.stripedRows),
                contentDisplay:
                  detail.contentDisplay ?? state.contentDisplay,
              });
            }}
          />
        }
        empty={
          <Box margin={{ vertical: "xs" }} textAlign="center" color="inherit">
            <SpaceBetween size="m">
              <Box variant="strong" color="inherit">
                {isFiltered ? "No matching hosted zones" : "No hosted zones"}
              </Box>
              <Box variant="p" color="inherit">
                {isFiltered
                  ? "No hosted zones match your current search or filter criteria."
                  : "There are no hosted zones created for this account."}
              </Box>
              {isFiltered ? (
                <Button onClick={resetFilters}>Clear filters</Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => router.push("/hosted-zones/create")}
                >
                  Create hosted zone
                </Button>
              )}
            </SpaceBetween>
          </Box>
        }
      />

      <EditHostedZoneModal
        zone={selectedZone}
        visible={editModalOpen}
        onDismiss={() => setEditModalOpen(false)}
      />

      <DeleteHostedZoneModal
        zone={selectedZone}
        visible={deleteModalOpen}
        onDismiss={() => setDeleteModalOpen(false)}
        onDeleted={() => setSelectedItems([])}
      />
    </SpaceBetween>
  );
}

export default function HostedZonesPage() {
  return (
    <ConsoleShell
      contentType="table"
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Hosted zones", href: "/hosted-zones" },
      ]}
      tools={
        <HelpPanel header={<h2>Hosted zones</h2>}>
          <SpaceBetween size="s">
            <Box variant="p">
              A hosted zone is a container for records, and records contain
              information about how you want to route traffic for a specific
              domain, such as <code>example.com</code>, and its subdomains.
            </Box>
            <Box variant="h4">Public vs. Private hosted zones</Box>
            <Box variant="p">
              <strong>Public hosted zones</strong> contain records that specify
              how you want to route traffic on the internet.{" "}
              <strong>Private hosted zones</strong> contain records that specify
              how you want to route traffic within an Amazon VPC.
            </Box>
            <Box variant="h4">Deletion requirements</Box>
            <Box variant="p">
              Before deleting a hosted zone, delete all resource record sets
              except the default <code>NS</code> and <code>SOA</code> records.
            </Box>
          </SpaceBetween>
        </HelpPanel>
      }
    >
      <HostedZonesTableContent />
    </ConsoleShell>
  );
}
