"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import KeyValuePairs from "@cloudscape-design/components/key-value-pairs";
import Modal from "@cloudscape-design/components/modal";
import SpaceBetween from "@cloudscape-design/components/space-between";
import { useState } from "react";
import { useDeleteHostedZone } from "@/hooks/useHostedZones";
import { useNotifications } from "@/providers/NotificationProvider";
import { ApiClientError } from "@/services/apiClient";
import type { HostedZone } from "@/types/hostedZone";

interface DeleteHostedZoneModalProps {
  zone: HostedZone | null;
  visible: boolean;
  onDismiss: () => void;
  onDeleted?: () => void;
}

export function DeleteHostedZoneModal({
  zone,
  visible,
  onDismiss,
  onDeleted,
}: DeleteHostedZoneModalProps) {
  const { notify } = useNotifications();
  const deleteMutation = useDeleteHostedZone();

  const [confirmText, setConfirmText] = useState("");
  const [errorText, setErrorText] = useState<string | null>(null);
  const [prevZoneId, setPrevZoneId] = useState<string | null>(null);

  if (zone && zone.id !== prevZoneId) {
    setPrevZoneId(zone.id);
    setConfirmText("");
    setErrorText(null);
  }

  const handleClose = () => {
    if (deleteMutation.isPending) return;
    setConfirmText("");
    setErrorText(null);
    onDismiss();
  };

  const hasNonDefaultRecords = (zone?.record_count ?? 0) > 2;
  const isConfirmed = confirmText.trim().toLowerCase() === "delete";

  const handleDelete = async () => {
    if (!zone || !isConfirmed) return;
    setErrorText(null);

    try {
      await deleteMutation.mutateAsync(zone.id);
      notify({
        type: "success",
        header: `Hosted zone ${zone.name} deleted`,
        content: `Hosted zone ${zone.id} was permanently removed.`,
      });
      setConfirmText("");
      onDismiss();
      onDeleted?.();
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to delete hosted zone.";
      setErrorText(message);
      notify({
        type: "error",
        header: `Unable to delete ${zone.name}`,
        content: message,
      });
    }
  };

  return (
    <Modal
      visible={visible && Boolean(zone)}
      closeAriaLabel="Close delete hosted zone modal"
      onDismiss={handleClose}
      header={`Delete ${zone?.name ?? "hosted zone"}?`}
      footer={
        <Box float="right">
          <SpaceBetween direction="horizontal" size="xs">
            <Button
              variant="link"
              disabled={deleteMutation.isPending}
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={deleteMutation.isPending}
              disabled={!isConfirmed || deleteMutation.isPending}
              onClick={() => void handleDelete()}
            >
              Delete
            </Button>
          </SpaceBetween>
        </Box>
      }
    >
      {zone && (
        <SpaceBetween size="m">
          <Alert type="warning" header="This action cannot be undone">
            Deleting hosted zone <strong>{zone.name}</strong> permanently
            removes its configuration. A hosted zone can only be deleted when it
            contains only the default NS and SOA records.
          </Alert>

          {hasNonDefaultRecords && (
            <Alert type="error" header="Hosted zone is not empty">
              This hosted zone currently has{" "}
              <strong>{zone.record_count}</strong> records (including{" "}
              {zone.record_count - 2} non-default user record
              {zone.record_count - 2 === 1 ? "" : "s"}). Delete all non-default
              DNS records before deleting this hosted zone.
            </Alert>
          )}

          {errorText && <Alert type="error">{errorText}</Alert>}

          <KeyValuePairs
            columns={2}
            items={[
              { label: "Domain name", value: zone.name },
              {
                label: "Hosted zone ID",
                value: <code className="aws-nowrap-token">{zone.id}</code>,
              },
              { label: "Record count", value: String(zone.record_count) },
            ]}
          />

          <FormField
            label="Confirm deletion"
            description="To confirm deletion, type delete in the field below."
          >
            <Input
              value={confirmText}
              disabled={deleteMutation.isPending}
              placeholder="delete"
              onChange={({ detail }) => setConfirmText(detail.value)}
            />
          </FormField>
        </SpaceBetween>
      )}
    </Modal>
  );
}
