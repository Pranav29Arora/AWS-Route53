"use client";

import Alert from "@cloudscape-design/components/alert";
import Badge from "@cloudscape-design/components/badge";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ButtonDropdown from "@cloudscape-design/components/button-dropdown";
import CollectionPreferences, {
  type CollectionPreferencesProps,
} from "@cloudscape-design/components/collection-preferences";
import CopyToClipboard from "@cloudscape-design/components/copy-to-clipboard";
import ExpandableSection from "@cloudscape-design/components/expandable-section";
import Header from "@cloudscape-design/components/header";
import HelpPanel from "@cloudscape-design/components/help-panel";
import KeyValuePairs from "@cloudscape-design/components/key-value-pairs";
import Link from "@cloudscape-design/components/link";
import Pagination from "@cloudscape-design/components/pagination";
import Select, { type SelectProps } from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import Table, { type TableProps } from "@cloudscape-design/components/table";
import TextFilter from "@cloudscape-design/components/text-filter";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DeleteHostedZoneModal } from "@/components/hosted-zones/DeleteHostedZoneModal";
import { EditHostedZoneModal } from "@/components/hosted-zones/EditHostedZoneModal";
import {
  ConsoleShell,
  useConsoleTools,
} from "@/components/layout/ConsoleShell";
import { DeleteDnsRecordsModal } from "@/components/records/DeleteDnsRecordsModal";
import { EditDnsRecordModal } from "@/components/records/EditDnsRecordModal";
import { ImportBindZoneModal } from "@/components/records/ImportBindZoneModal";
import { useDnsRecordsList } from "@/hooks/useDnsRecords";
import { useHostedZoneDetail } from "@/hooks/useHostedZones";
import type { DnsRecordSortField } from "@/services/dnsRecordsApi";
import {
  exportHostedZoneBind,
  exportHostedZoneJson,
} from "@/services/hostedZonesApi";
import type { DnsRecord, RecordType } from "@/types/dnsRecord";

const RECORD_TYPE_OPTIONS: SelectProps.Option[] = [
  { label: "All record types", value: "" },
  { label: "A", value: "A" },
  { label: "AAAA", value: "AAAA" },
  { label: "CNAME", value: "CNAME" },
  { label: "TXT", value: "TXT" },
  { label: "MX", value: "MX" },
  { label: "NS", value: "NS" },
  { label: "SOA", value: "SOA" },
  { label: "PTR", value: "PTR" },
  { label: "SRV", value: "SRV" },
  { label: "CAA", value: "CAA" },
];

const DEFAULT_RECORD_DISPLAY: ReadonlyArray<CollectionPreferencesProps.ContentDisplayItem> =
  [
    { id: "name", visible: true },
    { id: "record_type", visible: true },
    { id: "routing_policy", visible: true },
    { id: "set_identifier", visible: true },
    { id: "alias", visible: true },
    { id: "values", visible: true },
    { id: "ttl", visible: true },
    { id: "health_check_id", visible: true },
  ];

function formatDifferentiator(item: DnsRecord): string {
  const parts: string[] = [];
  if (item.set_identifier) {
    parts.push(item.set_identifier);
  }
  if (item.routing_config && typeof item.routing_config === "object") {
    const cfg = item.routing_config as Record<string, unknown>;
    if (cfg.weight !== undefined) parts.push(`Weight: ${cfg.weight}`);
    else if (cfg.region !== undefined) parts.push(`Region: ${cfg.region}`);
    else if (cfg.failover !== undefined) parts.push(`${cfg.failover}`);
    else if (cfg.location !== undefined) parts.push(`Geo: ${cfg.location}`);
    else if (cfg.cidr !== undefined) parts.push(`CIDR: ${cfg.cidr}`);
  }
  return parts.length > 0 ? parts.join(" • ") : "-";
}

function HostedZoneDetailContent({ zoneId }: { zoneId: string }) {
  const router = useRouter();
  const { openTools } = useConsoleTools();

  const zoneQuery = useHostedZoneDetail(zoneId);
  const zone = zoneQuery.data ?? null;

  const [recordSearch, setRecordSearch] = useState("");
  const [recordTypeFilter, setRecordTypeFilter] = useState<RecordType | "">("");
  const [sortBy, setSortBy] = useState<DnsRecordSortField>("name");
  const [sortDesc, setSortDesc] = useState(false);
  const [recordPage, setRecordPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [wrapLines, setWrapLines] = useState(true);
  const [stripedRows, setStripedRows] = useState(false);
  const [contentDisplay, setContentDisplay] = useState(DEFAULT_RECORD_DISPLAY);

  const [selectedRecords, setSelectedRecords] = useState<DnsRecord[]>([]);
  const [editZoneModalOpen, setEditZoneModalOpen] = useState(false);
  const [deleteZoneModalOpen, setDeleteZoneModalOpen] = useState(false);
  const [editRecordTarget, setEditRecordTarget] = useState<DnsRecord | null>(
    null
  );
  const [deleteRecordsModalOpen, setDeleteRecordsModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [exportWarnings, setExportWarnings] = useState<string[]>([]);

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExport = async (
    format: "json" | "bind",
    selectedOnly: boolean
  ) => {
    setExportWarnings([]);
    const ids = selectedOnly ? activeSelection.map((r) => r.id) : undefined;
    if (format === "json") {
      const data = await exportHostedZoneJson(zoneId, ids);
      const safeName = (zone?.name ?? zoneId).replace(/\.$/, "");
      triggerDownload(
        selectedOnly ? `${safeName}-selected.json` : `${safeName}.json`,
        JSON.stringify(data, null, 2),
        "application/json"
      );
      return;
    }
    const bindData = await exportHostedZoneBind(zoneId, ids);
    if (bindData.warnings.length > 0) {
      setExportWarnings(bindData.warnings);
    }
    triggerDownload(
      selectedOnly ? `selected-${bindData.filename}` : bindData.filename,
      bindData.content,
      "text/plain;charset=utf-8"
    );
  };

  const recordsQuery = useDnsRecordsList(zoneId, {
    search: recordSearch,
    record_type: recordTypeFilter,
    sort_by: sortBy,
    sort_order: sortDesc ? "desc" : "asc",
    page: recordPage,
    page_size: pageSize,
  });

  const records = useMemo(
    () => recordsQuery.data?.items ?? [],
    [recordsQuery.data?.items]
  );
  const totalRecords = recordsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, recordsQuery.data?.total_pages ?? 1);

  const activeSelection = records.filter((row) =>
    selectedRecords.some((sel) => sel.id === row.id)
  );

  const selectedSingleRecord =
    activeSelection.length === 1 ? activeSelection[0] : null;
  const hasAnyDeletableSelected = activeSelection.some(
    (r) => !r.is_system_record
  );

  const selectedTypeOption = useMemo(
    () =>
      RECORD_TYPE_OPTIONS.find((opt) => opt.value === recordTypeFilter) ??
      RECORD_TYPE_OPTIONS[0],
    [recordTypeFilter]
  );

  const recordColumns: TableProps.ColumnDefinition<DnsRecord>[] = useMemo(
    () => [
      {
        id: "name",
        header: "Record name",
        sortingField: "name",
        minWidth: 160,
        isRowHeader: true,
        cell: (item) => (
          <SpaceBetween direction="horizontal" size="xs" alignItems="center">
            <Link
              href={`#edit-${item.id}`}
              onFollow={(e) => {
                e.preventDefault();
                setEditRecordTarget(item);
              }}
            >
              {item.name}
            </Link>
            {item.is_system_record && <Badge color="grey">Default</Badge>}
          </SpaceBetween>
        ),
      },
      {
        id: "record_type",
        header: "Type",
        sortingField: "record_type",
        width: 75,
        cell: (item) => <code>{item.record_type}</code>,
      },
      {
        id: "routing_policy",
        header: "Routing policy",
        sortingField: "routing_policy",
        width: 115,
        cell: (item) =>
          item.routing_policy.charAt(0) +
          item.routing_policy.slice(1).toLowerCase().replace("_", " "),
      },
      {
        id: "set_identifier",
        header: "Differentiator",
        width: 120,
        cell: (item) => formatDifferentiator(item),
      },
      {
        id: "alias",
        header: "Alias",
        width: 65,
        cell: (item) => (item.is_alias ? "Yes" : "No"),
      },
      {
        id: "values",
        header: "Value/Route traffic to",
        minWidth: 200,
        maxWidth: 320,
        cell: (item) => {
          if (item.is_alias && item.alias_target) {
            return (
              <SpaceBetween size="xxxs">
                <span>{item.alias_target.dns_name}</span>
                <Box fontSize="body-s" color="text-body-secondary">
                  Zone: {item.alias_target.hosted_zone_id}
                </Box>
              </SpaceBetween>
            );
          }
          return (
            <SpaceBetween size="xxxs">
              {item.values.map((val, idx) => (
                <div
                  key={`${item.id}-val-${idx}`}
                  style={{ overflowWrap: "anywhere" }}
                >
                  <code>{val}</code>
                </div>
              ))}
            </SpaceBetween>
          );
        },
      },
      {
        id: "ttl",
        header: "TTL (seconds)",
        sortingField: "ttl",
        width: 100,
        cell: (item) => (item.ttl !== null ? String(item.ttl) : "-"),
      },
      {
        id: "health_check_id",
        header: "Health check ID",
        width: 130,
        cell: (item) =>
          item.health_check_id ? <code>{item.health_check_id}</code> : "-",
      },
    ],
    []
  );

  if (zoneQuery.isLoading) {
    return (
      <Box textAlign="center" padding={{ top: "xxxl" }}>
        <SpaceBetween size="s" alignItems="center">
          <Spinner size="large" />
          <Box color="text-body-secondary">Loading hosted zone details...</Box>
        </SpaceBetween>
      </Box>
    );
  }

  if (zoneQuery.isError || !zone) {
    return (
      <SpaceBetween size="l">
        <Alert
          type="error"
          header="Hosted zone unavailable"
          action={
            <Button onClick={() => router.push("/hosted-zones")}>
              Back to Hosted zones
            </Button>
          }
        >
          {zoneQuery.error?.message ?? "Hosted zone could not be found."}
        </Alert>
      </SpaceBetween>
    );
  }

  const isFiltered = Boolean(recordSearch.trim() || recordTypeFilter);

  return (
    <SpaceBetween size="l">
      <Header
        variant="h1"
        info={
          <Link variant="info" onFollow={openTools}>
            Info
          </Link>
        }
        description={`Hosted zone ID: ${zone.id}`}
        actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button
              iconName="refresh"
              ariaLabel="Refresh hosted zone and records"
              loading={
                (zoneQuery.isFetching || recordsQuery.isFetching) &&
                !zoneQuery.isLoading
              }
              onClick={() => {
                void zoneQuery.refetch();
                void recordsQuery.refetch();
              }}
            />
            <Button onClick={() => setImportModalOpen(true)}>
              Import zone file
            </Button>
            <ButtonDropdown
              items={[
                { id: "export-json", text: "Export zone as JSON" },
                { id: "export-bind", text: "Export zone as BIND (.zone)" },
              ]}
              onItemClick={({ detail }) => {
                void handleExport(
                  detail.id === "export-bind" ? "bind" : "json",
                  false
                );
              }}
            >
              Export
            </ButtonDropdown>
            <Button onClick={() => setEditZoneModalOpen(true)}>
              Edit hosted zone
            </Button>
            <Button onClick={() => setDeleteZoneModalOpen(true)}>
              Delete hosted zone
            </Button>
            <Button
              variant="primary"
              onClick={() =>
                router.push(`/hosted-zones/${zone.id}/records/create`)
              }
            >
              Create record
            </Button>
          </SpaceBetween>
        }
      >
        {zone.name}
      </Header>

      <ExpandableSection
        variant="container"
        defaultExpanded
        headerText="Hosted zone details"
      >
        <KeyValuePairs
          columns={2}
          items={[
            {
              label: "Hosted zone name",
              value: zone.name,
            },
            {
              label: "Hosted zone ID",
              value: (
                <span className="aws-nowrap-token">
                  <CopyToClipboard
                    variant="inline"
                    textToCopy={zone.id}
                    copyButtonAriaLabel="Copy hosted zone ID"
                    copySuccessText="Copied"
                    copyErrorText="Failed to copy"
                  />
                </span>
              ),
            },
            {
              label: "Type",
              value: (
                <StatusIndicator
                  type={zone.zone_type === "PUBLIC" ? "success" : "info"}
                >
                  {zone.zone_type === "PUBLIC"
                    ? "Public hosted zone"
                    : "Private hosted zone"}
                </StatusIndicator>
              ),
            },
            {
              label: "Record count",
              value: String(zone.record_count),
            },
            {
              label: "Description",
              value: zone.description || "-",
            },
            {
              label: "Created",
              value: new Date(zone.created_at).toLocaleString(),
            },
            ...(zone.zone_type === "PRIVATE"
              ? [
                  {
                    label: "Associated VPC (mock)",
                    value: `${zone.vpc_id ?? "-"} (${zone.vpc_region ?? "us-east-1"})`,
                  },
                ]
              : []),
            {
              label: "Name servers",
              value:
                zone.name_servers.length > 0 ? (
                  <SpaceBetween size="xxxs">
                    {zone.name_servers.map((ns) => (
                      <div key={ns} className="aws-nowrap-token">
                        <CopyToClipboard
                          variant="inline"
                          textToCopy={ns}
                          copyButtonAriaLabel={`Copy name server ${ns}`}
                          copySuccessText="Copied"
                          copyErrorText="Failed to copy"
                        />
                      </div>
                    ))}
                  </SpaceBetween>
                ) : (
                  "-"
                ),
            },
          ]}
        />
      </ExpandableSection>

      {recordsQuery.isError && (
        <Alert
          type="error"
          header="Unable to load DNS records"
          action={
            <Button onClick={() => void recordsQuery.refetch()}>Retry</Button>
          }
        >
          {recordsQuery.error.message}
        </Alert>
      )}

      <Table<DnsRecord>
        trackBy="id"
        stickyHeader
        loading={recordsQuery.isLoading}
        loadingText="Loading DNS records..."
        wrapLines={wrapLines}
        stripedRows={stripedRows}
        columnDisplay={contentDisplay}
        selectionType="multi"
        selectedItems={activeSelection}
        onSelectionChange={({ detail }) =>
          setSelectedRecords(detail.selectedItems)
        }
        sortingColumn={{ sortingField: sortBy }}
        sortingDescending={sortDesc}
        onSortingChange={({ detail }) => {
          setSortBy(
            (detail.sortingColumn.sortingField ?? "name") as DnsRecordSortField
          );
          setSortDesc(Boolean(detail.isDescending));
          setRecordPage(1);
        }}
        header={
          <Header
            variant="h2"
            counter={
              activeSelection.length > 0
                ? `(${totalRecords} — ${activeSelection.length} selected)`
                : `(${totalRecords})`
            }
            description="Select records to edit, export, or delete. Default NS and SOA records cannot be deleted."
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button
                  iconName="refresh"
                  ariaLabel="Refresh DNS records"
                  loading={recordsQuery.isFetching && !recordsQuery.isLoading}
                  onClick={() => void recordsQuery.refetch()}
                />
                <ButtonDropdown
                  disabled={activeSelection.length === 0}
                  items={[
                    {
                      id: "bulk-json",
                      text: `Export selected as JSON (${activeSelection.length})`,
                    },
                    {
                      id: "bulk-bind",
                      text: `Export selected as BIND (${activeSelection.length})`,
                    },
                  ]}
                  onItemClick={({ detail }) => {
                    void handleExport(
                      detail.id === "bulk-bind" ? "bind" : "json",
                      true
                    );
                  }}
                >
                  Export selected
                </ButtonDropdown>
                <Button
                  disabled={!selectedSingleRecord}
                  onClick={() => {
                    if (selectedSingleRecord) {
                      setEditRecordTarget(selectedSingleRecord);
                    }
                  }}
                >
                  Edit record
                </Button>
                <Button
                  disabled={activeSelection.length === 0 || !hasAnyDeletableSelected}
                  onClick={() => setDeleteRecordsModalOpen(true)}
                >
                  Delete record{activeSelection.length > 1 ? "s" : ""}
                </Button>
                <Button
                  variant="primary"
                  onClick={() =>
                    router.push(`/hosted-zones/${zone.id}/records/create`)
                  }
                >
                  Create record
                </Button>
              </SpaceBetween>
            }
          >
            Records
          </Header>
        }
        columnDefinitions={recordColumns}
        items={records}
        filter={
          <div className="aws-table-filters">
            <div className="aws-table-filters__search">
              <TextFilter
                filteringText={recordSearch}
                filteringPlaceholder="Filter records by name, type, value, or ID"
                filteringAriaLabel="Filter DNS records"
                countText={
                  recordSearch.trim()
                    ? `${totalRecords} match${totalRecords === 1 ? "" : "es"}`
                    : undefined
                }
                onChange={({ detail }) => {
                  setRecordSearch(detail.filteringText);
                  setRecordPage(1);
                  setSelectedRecords([]);
                }}
              />
            </div>
            <div className="aws-table-filters__select">
              <Select
                selectedOption={selectedTypeOption}
                options={RECORD_TYPE_OPTIONS}
                ariaLabel="Filter by DNS record type"
                onChange={({ detail }) => {
                  setRecordTypeFilter(
                    (detail.selectedOption.value ?? "") as RecordType | ""
                  );
                  setRecordPage(1);
                  setSelectedRecords([]);
                }}
              />
            </div>
          </div>
        }
        pagination={
          <Pagination
            currentPageIndex={recordPage}
            pagesCount={totalPages}
            onChange={({ detail }) => {
              setRecordPage(detail.currentPageIndex);
              setSelectedRecords([]);
            }}
          />
        }
        preferences={
          <CollectionPreferences
            title="Preferences"
            confirmLabel="Confirm"
            cancelLabel="Cancel"
            preferences={{
              pageSize,
              wrapLines,
              stripedRows,
              contentDisplay: [...contentDisplay],
            }}
            pageSizePreference={{
              title: "Page size",
              options: [
                { value: 10, label: "10 records" },
                { value: 25, label: "25 records" },
                { value: 50, label: "50 records" },
                { value: 100, label: "100 records" },
              ],
            }}
            wrapLinesPreference={{
              label: "Wrap lines",
              description: "Wrap long record values and TXT strings",
            }}
            stripedRowsPreference={{
              label: "Striped rows",
              description: "Add alternating shaded rows",
            }}
            contentDisplayPreference={{
              title: "Column preferences",
              description: "Choose which record columns are displayed.",
              options: [
                { id: "name", label: "Record name", alwaysVisible: true },
                { id: "record_type", label: "Type" },
                { id: "routing_policy", label: "Routing policy" },
                { id: "set_identifier", label: "Differentiator" },
                { id: "alias", label: "Alias" },
                { id: "values", label: "Value/Route traffic to" },
                { id: "ttl", label: "TTL (seconds)" },
                { id: "health_check_id", label: "Health check ID" },
              ],
            }}
            onConfirm={({ detail }) => {
              setPageSize(detail.pageSize ?? 25);
              setWrapLines(Boolean(detail.wrapLines));
              setStripedRows(Boolean(detail.stripedRows));
              if (detail.contentDisplay) {
                setContentDisplay(detail.contentDisplay);
              }
              setRecordPage(1);
            }}
          />
        }
        empty={
          <Box margin={{ vertical: "xs" }} textAlign="center" color="inherit">
            <SpaceBetween size="m">
              <Box variant="strong" color="inherit">
                {isFiltered ? "No matching records" : "No DNS records"}
              </Box>
              <Box variant="p" color="inherit">
                {isFiltered
                  ? "No records match your current search or type filter."
                  : "Create a DNS record to route traffic for this hosted zone."}
              </Box>
              {isFiltered ? (
                <Button
                  onClick={() => {
                    setRecordSearch("");
                    setRecordTypeFilter("");
                    setRecordPage(1);
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() =>
                    router.push(`/hosted-zones/${zone.id}/records/create`)
                  }
                >
                  Create record
                </Button>
              )}
            </SpaceBetween>
          </Box>
        }
      />

      {exportWarnings.length > 0 && (
        <Alert
          type="warning"
          dismissible
          onDismiss={() => setExportWarnings([])}
          header="BIND export notices (Route 53-specific features)"
        >
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {exportWarnings.map((w, i) => (
              <li key={`exp-warn-${i}`}>{w}</li>
            ))}
          </ul>
        </Alert>
      )}

      <ImportBindZoneModal
        zoneId={zone.id}
        zoneName={zone.name}
        visible={importModalOpen}
        onDismiss={() => setImportModalOpen(false)}
      />

      <EditHostedZoneModal
        zone={zone}
        visible={editZoneModalOpen}
        onDismiss={() => setEditZoneModalOpen(false)}
      />

      <DeleteHostedZoneModal
        zone={zone}
        visible={deleteZoneModalOpen}
        onDismiss={() => setDeleteZoneModalOpen(false)}
        onDeleted={() => router.push("/hosted-zones")}
      />

      <EditDnsRecordModal
        zoneId={zone.id}
        zoneName={zone.name}
        record={editRecordTarget}
        visible={Boolean(editRecordTarget)}
        onDismiss={() => setEditRecordTarget(null)}
      />

      <DeleteDnsRecordsModal
        zoneId={zone.id}
        records={activeSelection}
        visible={deleteRecordsModalOpen}
        onDismiss={() => setDeleteRecordsModalOpen(false)}
        onDeleted={() => {
          setSelectedRecords([]);
          if (records.length === activeSelection.length && recordPage > 1) {
            setRecordPage(recordPage - 1);
          }
        }}
      />
    </SpaceBetween>
  );
}

export default function HostedZoneDetailPage() {
  const params = useParams<{ zoneId: string }>();
  const zoneId = params.zoneId ?? "";
  const zoneQuery = useHostedZoneDetail(zoneId);
  const breadcrumbTitle = zoneQuery.data?.name ?? zoneId;

  return (
    <ConsoleShell
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Hosted zones", href: "/hosted-zones" },
        { text: breadcrumbTitle, href: `/hosted-zones/${zoneId}` },
      ]}
      tools={
        <HelpPanel header={<h2>Hosted zone details &amp; records</h2>}>
          <SpaceBetween size="s">
            <Box variant="p">
              Review the assigned name servers, zone type, description, and
              resource record sets for this hosted zone.
            </Box>
            <Box variant="p">
              Default <code>NS</code> and <code>SOA</code> records are created
              automatically and marked with a <strong>Default</strong> badge.
              They cannot be deleted, though their TTL and values can be edited.
            </Box>
            <Box variant="p">
              Click any record name or select a single record and choose{" "}
              <strong>Edit record</strong> to update it.
            </Box>
          </SpaceBetween>
        </HelpPanel>
      }
    >
      <HostedZoneDetailContent zoneId={zoneId} />
    </ConsoleShell>
  );
}
