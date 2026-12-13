"use client";

import Alert from "@cloudscape-design/components/alert";
import Badge from "@cloudscape-design/components/badge";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Modal from "@cloudscape-design/components/modal";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Table from "@cloudscape-design/components/table";
import { useState } from "react";
import {
  useBulkDeleteDnsRecords,
  useDeleteDnsRecord,
} from "@/hooks/useDnsRecords";
import { useNotifications } from "@/providers/NotificationProvider";
import { ApiClientError } from "@/services/apiClient";
import type { DnsRecord } from "@/types/dnsRecord";

interface DeleteDnsRecordsModalProps {
  zoneId: string;
  records: DnsRecord[];
  visible: boolean;
  onDismiss: () => void;
  onDeleted: () => void;
}

export function DeleteDnsRecordsModal({
  zoneId,
  records,
  visible,
  onDismiss,
  onDeleted,
}: DeleteDnsRecordsModalProps) {
  const { notify } = useNotifications();
  const deleteOne = useDeleteDnsRecord(zoneId);
  const deleteBulk = useBulkDeleteDnsRecords(zoneId);
  const [errorText, setErrorText] = useState<string | null>(null);

  const isPending = deleteOne.isPending || deleteBulk.isPending;
  const protectedRecords = records.filter((r) => r.is_system_record);
  const deletableRecords = records.filter((r) => !r.is_system_record);
  const hasProtected = protectedRecords.length > 0;

  const handleClose = () => {
    if (isPending) return;
    setErrorText(null);
    onDismiss();
  };

  const handleDelete = async (targets: DnsRecord[]) => {
    if (targets.length === 0) return;
    setErrorText(null);

    try {
      if (targets.length === 1) {
        await deleteOne.mutateAsync(targets[0].id);
        notify({
          type: "success",
          header: `Deleted ${targets[0].name} (${targets[0].record_type})`,
          content: "The DNS record was removed from SQLite.",
        });
      } else {
        const res = await deleteBulk.mutateAsync(targets.map((r) => r.id));
        notify({
          type: "success",
          header: `Deleted ${res.deleted_count} DNS records`,
          content: "Selected records were removed from SQLite.",
        });
      }
      onDismiss();
      onDeleted();
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to delete selected records.";
      setErrorText(message);
      notify({
        type: "error",
        header: "Unable to delete DNS record(s)",
        content: message,
      });
    }
  };

  return (
    <Modal
      visible={visible && records.length > 0}
      size="medium"
      closeAriaLabel="Close delete records modal"
      onDismiss={handleClose}
      header={
        records.length === 1
          ? `Delete record ${records[0].name}?`
          : `Delete ${records.length} DNS records?`
      }
      footer={
        <Box float="right">
          <SpaceBetween direction="horizontal" size="xs">
            <Button variant="link" disabled={isPending} onClick={handleClose}>
              Cancel
            </Button>
            {hasProtected && deletableRecords.length > 0 && (
              <Button
                variant="primary"
                loading={isPending}
                onClick={() => void handleDelete(deletableRecords)}
              >
                Delete {deletableRecords.length} non-system record
                {deletableRecords.length === 1 ? "" : "s"}
              </Button>
            )}
            {!hasProtected && (
              <Button
                variant="primary"
                loading={isPending}
                onClick={() => void handleDelete(records)}
              >
                Delete
              </Button>
            )}
          </SpaceBetween>
        </Box>
      }
    >
      <SpaceBetween size="m">
        <Alert type="warning" header="Confirm record deletion">
          Deleting DNS records cannot be undone and immediately affects how
          traffic is routed for this hosted zone.
        </Alert>

        {hasProtected && (
          <Alert type="error" header="Default system records protected">
            Default apex <code>NS</code> and <code>SOA</code> records cannot be
            deleted in Route 53.{" "}
            {deletableRecords.length > 0
              ? "You can proceed with deleting only the non-system records selected."
              : "Deselect the default NS/SOA record(s) to continue."}
          </Alert>
        )}

        {errorText && <Alert type="error">{errorText}</Alert>}

        <Table<DnsRecord>
          variant="embedded"
          trackBy="id"
          items={records}
          columnDefinitions={[
            {
              id: "name",
              header: "Record name",
              cell: (item) => (
                <SpaceBetween direction="horizontal" size="xs" alignItems="center">
                  <span>{item.name}</span>
                  {item.is_system_record && <Badge color="grey">Default</Badge>}
                </SpaceBetween>
              ),
            },
            {
              id: "type",
              header: "Type",
              cell: (item) => <code>{item.record_type}</code>,
            },
            {
              id: "value",
              header: "Value",
              cell: (item) =>
                item.is_alias && item.alias_target
                  ? item.alias_target.dns_name
                  : item.values.join(", "),
            },
          ]}
        />
      </SpaceBetween>
    </Modal>
  );
}
