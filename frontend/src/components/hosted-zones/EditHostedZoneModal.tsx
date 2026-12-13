"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import FormField from "@cloudscape-design/components/form-field";
import KeyValuePairs from "@cloudscape-design/components/key-value-pairs";
import Modal from "@cloudscape-design/components/modal";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Textarea from "@cloudscape-design/components/textarea";
import { useState } from "react";
import { useUpdateHostedZone } from "@/hooks/useHostedZones";
import { useNotifications } from "@/providers/NotificationProvider";
import { ApiClientError } from "@/services/apiClient";
import type { HostedZone } from "@/types/hostedZone";

interface EditHostedZoneModalProps {
  zone: HostedZone | null;
  visible: boolean;
  onDismiss: () => void;
}

export function EditHostedZoneModal({
  zone,
  visible,
  onDismiss,
}: EditHostedZoneModalProps) {
  const { notify } = useNotifications();
  const updateMutation = useUpdateHostedZone();

  const [description, setDescription] = useState(zone?.description ?? "");
  const [prevZoneId, setPrevZoneId] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  if (zone && zone.id !== prevZoneId) {
    setPrevZoneId(zone.id);
    setDescription(zone.description ?? "");
    setErrorText(null);
  }

  const handleClose = () => {
    if (updateMutation.isPending) return;
    setErrorText(null);
    onDismiss();
  };

  const handleSave = async () => {
    if (!zone) return;
    setErrorText(null);
    if (description.length > 256) {
      setErrorText("Description must be 256 characters or fewer.");
      return;
    }

    try {
      const updated = await updateMutation.mutateAsync({
        zoneId: zone.id,
        payload: {
          description: description.trim() ? description.trim() : null,
        },
      });
      notify({
        type: "success",
        header: `Hosted zone ${updated.name} updated`,
        content: `Saved description changes for ${updated.id}.`,
      });
      onDismiss();
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to update hosted zone.";
      setErrorText(message);
    }
  };

  return (
    <Modal
      visible={visible && Boolean(zone)}
      closeAriaLabel="Close edit hosted zone modal"
      onDismiss={handleClose}
      header={`Edit hosted zone: ${zone?.name ?? ""}`}
      footer={
        <Box float="right">
          <SpaceBetween direction="horizontal" size="xs">
            <Button
              variant="link"
              disabled={updateMutation.isPending}
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={updateMutation.isPending}
              onClick={() => void handleSave()}
            >
              Save changes
            </Button>
          </SpaceBetween>
        </Box>
      }
    >
      {zone && (
        <SpaceBetween size="m">
          {errorText && <Alert type="error">{errorText}</Alert>}

          <Alert type="info">
            Hosted zone ID, domain name, and zone type cannot be modified after
            creation in Route 53.
          </Alert>

          <KeyValuePairs
            columns={3}
            items={[
              { label: "Domain name", value: zone.name },
              {
                label: "Type",
                value:
                  zone.zone_type === "PUBLIC"
                    ? "Public hosted zone"
                    : "Private hosted zone",
              },
              { label: "Hosted zone ID", value: <code>{zone.id}</code> },
            ]}
          />

          <FormField
            label="Description"
            description="Optional comment describing the purpose of this hosted zone (max 256 characters)."
            constraintText={`${description.length}/256 characters`}
          >
            <Textarea
              value={description}
              disabled={updateMutation.isPending}
              placeholder="Enter a description for this hosted zone"
              rows={3}
              onChange={({ detail }) => {
                setDescription(detail.value);
                if (errorText) setErrorText(null);
              }}
            />
          </FormField>
        </SpaceBetween>
      )}
    </Modal>
  );
}
