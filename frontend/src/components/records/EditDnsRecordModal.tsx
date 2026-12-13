"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Modal from "@cloudscape-design/components/modal";
import SpaceBetween from "@cloudscape-design/components/space-between";
import { useState } from "react";
import {
  buildRoutingConfig,
  createEmptyRecordDraft,
  DnsRecordFormFields,
  type RecordDraft,
} from "@/components/records/DnsRecordFormFields";
import { useUpdateDnsRecord } from "@/hooks/useDnsRecords";
import { useNotifications } from "@/providers/NotificationProvider";
import { ApiClientError } from "@/services/apiClient";
import type { DnsRecord } from "@/types/dnsRecord";
import {
  parseValuesText,
  previewRecordFqdn,
  validateRecordNameClient,
  validateRecordValuesClient,
} from "@/utils/dnsValidation";

interface EditDnsRecordModalProps {
  zoneId: string;
  zoneName: string;
  record: DnsRecord | null;
  visible: boolean;
  onDismiss: () => void;
}

function recordToDraft(record: DnsRecord, zoneName: string): RecordDraft {
  const zoneBare = zoneName.replace(/\.$/, "").toLowerCase();
  const recBare = record.name.replace(/\.$/, "").toLowerCase();
  let shortName = "";
  if (recBare !== zoneBare) {
    shortName = recBare.endsWith(`.${zoneBare}`)
      ? recBare.slice(0, -(zoneBare.length + 1))
      : recBare;
  }
  const cfg = (record.routing_config ?? {}) as Record<string, unknown>;
  return {
    ...createEmptyRecordDraft("edit"),
    name: shortName,
    recordType: record.record_type,
    valuesText: record.values.join("\n"),
    ttlText: record.ttl !== null ? String(record.ttl) : "300",
    isAlias: record.is_alias,
    aliasDnsName: record.alias_target?.dns_name ?? "",
    aliasHostedZoneId: record.alias_target?.hosted_zone_id ?? "",
    evaluateTargetHealth: record.alias_target?.evaluate_target_health ?? false,
    routingPolicy: record.routing_policy,
    setIdentifier: record.set_identifier ?? "",
    routingWeight: cfg.weight !== undefined ? String(cfg.weight) : "100",
    routingRegion: cfg.region !== undefined ? String(cfg.region) : "us-east-1",
    routingFailover:
      cfg.failover !== undefined ? String(cfg.failover) : "PRIMARY",
    routingGeo: cfg.location !== undefined ? String(cfg.location) : "US",
    routingCidr:
      cfg.cidr !== undefined ? String(cfg.cidr) : "192.0.2.0/24",
    healthCheckId: record.health_check_id ?? "",
  };
}

export function EditDnsRecordModal({
  zoneId,
  zoneName,
  record,
  visible,
  onDismiss,
}: EditDnsRecordModalProps) {
  const { notify } = useNotifications();
  const updateMutation = useUpdateDnsRecord(zoneId);

  const [draft, setDraft] = useState<RecordDraft>(() =>
    createEmptyRecordDraft("init")
  );
  const [prevRecordKey, setPrevRecordKey] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [valuesError, setValuesError] = useState<string | null>(null);
  const [ttlError, setTtlError] = useState<string | null>(null);
  const [setIdError, setSetIdError] = useState<string | null>(null);
  const [aliasError, setAliasError] = useState<string | null>(null);

  const currentKey = record ? `${record.id}:${record.updated_at}` : null;
  if (record && currentKey !== prevRecordKey) {
    setPrevRecordKey(currentKey);
    setDraft(recordToDraft(record, zoneName));
    setErrorBanner(null);
    setNameError(null);
    setValuesError(null);
    setTtlError(null);
    setSetIdError(null);
    setAliasError(null);
  }

  const handleClose = () => {
    if (updateMutation.isPending) return;
    setErrorBanner(null);
    onDismiss();
  };

  const handleSave = async () => {
    if (!record) return;
    setErrorBanner(null);
    setNameError(null);
    setValuesError(null);
    setTtlError(null);
    setSetIdError(null);
    setAliasError(null);

    const fqdn = previewRecordFqdn(draft.name, zoneName);
    if (!record.is_system_record) {
      const nErr = validateRecordNameClient(draft.name, zoneName);
      if (nErr) {
        setNameError(nErr);
        return;
      }
      if (draft.recordType === "CNAME" && fqdn === zoneName.toLowerCase()) {
        setNameError(
          "CNAME records cannot be created at the root zone apex. Enter a subdomain such as www."
        );
        return;
      }
    }
    const parsedValues = parseValuesText(draft.valuesText);

    if (draft.isAlias) {
      if (!draft.aliasDnsName.trim() || !draft.aliasHostedZoneId.trim()) {
        setAliasError("Alias target DNS name and hosted zone ID are required.");
        return;
      }
    } else {
      if (!record.is_system_record) {
        const valErr = validateRecordValuesClient(
          draft.recordType,
          parsedValues,
          fqdn,
          zoneName
        );
        if (valErr) {
          setValuesError(valErr);
          return;
        }
      } else if (parsedValues.length === 0) {
        setValuesError("Enter at least one record value.");
        return;
      }

      const ttlNum = Number(draft.ttlText);
      if (
        !draft.ttlText.trim() ||
        !Number.isInteger(ttlNum) ||
        ttlNum < 0 ||
        ttlNum > 2_147_483_647
      ) {
        setTtlError("TTL must be an integer between 0 and 2147483647.");
        return;
      }
    }

    if (draft.routingPolicy !== "SIMPLE" && !draft.setIdentifier.trim()) {
      setSetIdError("Set identifier is required for non-simple routing.");
      return;
    }

    try {
      const updated = await updateMutation.mutateAsync({
        recordId: record.id,
        payload: {
          ...(record.is_system_record
            ? {}
            : {
                name: draft.name.trim(),
                record_type: draft.recordType,
                is_alias: draft.isAlias,
                routing_policy: draft.routingPolicy,
                set_identifier:
                  draft.routingPolicy === "SIMPLE"
                    ? null
                    : draft.setIdentifier.trim(),
                health_check_id: draft.healthCheckId || null,
                routing_config: buildRoutingConfig(draft),
              }),
          values: draft.isAlias ? [] : parsedValues,
          ttl: draft.isAlias ? null : Number(draft.ttlText),
          alias_target: draft.isAlias
            ? {
                hosted_zone_id: draft.aliasHostedZoneId.trim(),
                dns_name: draft.aliasDnsName.trim(),
                evaluate_target_health: draft.evaluateTargetHealth,
              }
            : null,
        },
      });
      notify({
        type: "success",
        header: `Record ${updated.name} (${updated.record_type}) updated`,
        content: "Changes saved to SQLite.",
      });
      onDismiss();
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to update record.";
      setErrorBanner(message);
    }
  };

  return (
    <Modal
      visible={visible && Boolean(record)}
      size="large"
      closeAriaLabel="Close edit record modal"
      onDismiss={handleClose}
      header={`Edit record: ${record?.name ?? ""} (${record?.record_type ?? ""})`}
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
              Save
            </Button>
          </SpaceBetween>
        </Box>
      }
    >
      {record && (
        <SpaceBetween size="m">
          {record.is_system_record && (
            <Alert type="info">
              This is a default system {record.record_type} record. Record name,
              type, and routing policy are locked; you may adjust TTL and
              values.
            </Alert>
          )}
          {errorBanner && <Alert type="error">{errorBanner}</Alert>}

          <DnsRecordFormFields
            draft={draft}
            zoneName={zoneName}
            disabled={updateMutation.isPending}
            isSystemRecord={record.is_system_record}
            nameError={nameError}
            valuesError={valuesError}
            ttlError={ttlError}
            setIdError={setIdError}
            aliasError={aliasError}
            onChange={(next) => {
              setDraft(next);
              setErrorBanner(null);
              setNameError(null);
              setValuesError(null);
              setTtlError(null);
              setSetIdError(null);
              setAliasError(null);
            }}
          />
        </SpaceBetween>
      )}
    </Modal>
  );
}
