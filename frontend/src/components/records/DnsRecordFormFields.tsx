"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Checkbox from "@cloudscape-design/components/checkbox";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import Link from "@cloudscape-design/components/link";
import Select, { type SelectProps } from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Textarea from "@cloudscape-design/components/textarea";
import Toggle from "@cloudscape-design/components/toggle";
import type { RecordType, RoutingPolicy } from "@/types/dnsRecord";
import {
  getRecordTypeMeta,
  MOCK_ALIAS_TARGETS,
  MOCK_HEALTH_CHECK_OPTIONS,
  previewRecordFqdn,
  ROUTING_POLICY_OPTIONS,
  TTL_PRESET_OPTIONS,
  USER_RECORD_TYPE_META,
} from "@/utils/dnsValidation";

export interface RecordDraft {
  key: string;
  name: string;
  recordType: RecordType;
  valuesText: string;
  ttlText: string;
  isAlias: boolean;
  aliasDnsName: string;
  aliasHostedZoneId: string;
  evaluateTargetHealth: boolean;
  routingPolicy: RoutingPolicy;
  setIdentifier: string;
  routingWeight: string;
  routingRegion: string;
  routingFailover: string;
  routingGeo: string;
  routingCidr: string;
  healthCheckId: string;
}

export function createEmptyRecordDraft(keySuffix = "1"): RecordDraft {
  return {
    key: `rec-${Date.now()}-${keySuffix}`,
    name: "",
    recordType: "A",
    valuesText: "",
    ttlText: "300",
    isAlias: false,
    aliasDnsName: MOCK_ALIAS_TARGETS[0].value,
    aliasHostedZoneId: MOCK_ALIAS_TARGETS[0].hostedZoneId,
    evaluateTargetHealth: false,
    routingPolicy: "SIMPLE",
    setIdentifier: "",
    routingWeight: "100",
    routingRegion: "us-east-1",
    routingFailover: "PRIMARY",
    routingGeo: "US",
    routingCidr: "192.0.2.0/24",
    healthCheckId: "",
  };
}

interface DnsRecordFormFieldsProps {
  draft: RecordDraft;
  zoneName: string;
  disabled?: boolean;
  isSystemRecord?: boolean;
  nameError?: string | null;
  valuesError?: string | null;
  ttlError?: string | null;
  setIdError?: string | null;
  aliasError?: string | null;
  onOpenInfo?: () => void;
  onChange: (next: RecordDraft) => void;
}

export function DnsRecordFormFields({
  draft,
  zoneName,
  disabled = false,
  isSystemRecord = false,
  nameError,
  valuesError,
  ttlError,
  setIdError,
  aliasError,
  onOpenInfo,
  onChange,
}: DnsRecordFormFieldsProps) {
  const typeMeta = getRecordTypeMeta(draft.recordType);
  const fqdnPreview = previewRecordFqdn(draft.name, zoneName);

  const typeOptions: SelectProps.Option[] = USER_RECORD_TYPE_META.map((m) => ({
    label: m.type,
    value: m.type,
    description: m.label,
  }));

  const selectedTypeOption =
    typeOptions.find((o) => o.value === draft.recordType) ?? {
      label: draft.recordType,
      value: draft.recordType,
    };

  const routingOptions: SelectProps.Option[] = ROUTING_POLICY_OPTIONS.map(
    (r) => ({
      label: r.label,
      value: r.value,
      description: r.description,
    })
  );

  const selectedRoutingOption =
    routingOptions.find((o) => o.value === draft.routingPolicy) ??
    routingOptions[0];

  const healthCheckOptions: SelectProps.Option[] =
    MOCK_HEALTH_CHECK_OPTIONS.map((h) => ({
      label: h.label,
      value: h.value,
    }));

  const selectedHealthCheckOption =
    healthCheckOptions.find((h) => h.value === draft.healthCheckId) ??
    healthCheckOptions[0];

  const aliasPresetOptions: SelectProps.Option[] = MOCK_ALIAS_TARGETS.map(
    (t) => ({
      label: t.label,
      value: t.value,
      description: `Hosted zone ID: ${t.hostedZoneId}`,
    })
  );

  const selectedAliasPreset =
    aliasPresetOptions.find((t) => t.value === draft.aliasDnsName) ?? null;

  return (
    <SpaceBetween size="m">
      <ColumnLayout columns={2}>
        <FormField
          label="Record name"
          info={
            onOpenInfo ? (
              <Link variant="info" onFollow={onOpenInfo}>
                Info
              </Link>
            ) : undefined
          }
          description={
            <span>
              Leave blank for the zone apex. Resulting FQDN:{" "}
              <code>{fqdnPreview}</code>
            </span>
          }
          errorText={nameError}
        >
          <div style={{ display: "flex", alignItems: "stretch", gap: 6 }}>
            <div style={{ flex: 1 }}>
              <Input
                value={draft.name}
                disabled={disabled || isSystemRecord}
                placeholder="subdomain"
                onChange={({ detail }) =>
                  onChange({ ...draft, name: detail.value })
                }
              />
            </div>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "0 10px",
                borderRadius: 8,
                border: "1px solid #d5dbdb",
                backgroundColor: "#f2f3f3",
                color: "#414d5c",
                fontSize: 13,
                whiteSpace: "nowrap",
              }}
            >
              .{zoneName.replace(/\.$/, "")}
            </span>
          </div>
        </FormField>

        <FormField
          label="Record type"
          info={
            onOpenInfo ? (
              <Link variant="info" onFollow={onOpenInfo}>
                Info
              </Link>
            ) : undefined
          }
          description="Choose the DNS record type for this resource record set."
        >
          <Select
            selectedOption={selectedTypeOption}
            options={typeOptions}
            disabled={disabled || isSystemRecord}
            onChange={({ detail }) => {
              const nextType = (detail.selectedOption.value ??
                "A") as RecordType;
              const nextMeta = getRecordTypeMeta(nextType);
              onChange({
                ...draft,
                recordType: nextType,
                isAlias: nextMeta.supportsAlias ? draft.isAlias : false,
              });
            }}
          />
        </FormField>
      </ColumnLayout>

      {typeMeta.supportsAlias && !isSystemRecord && (
        <FormField
          label="Alias"
          info={
            onOpenInfo ? (
              <Link variant="info" onFollow={onOpenInfo}>
                Info
              </Link>
            ) : undefined
          }
          description="Route traffic to an AWS resource target instead of static IP/hostname values."
        >
          <Toggle
            checked={draft.isAlias}
            disabled={disabled}
            onChange={({ detail }) =>
              onChange({ ...draft, isAlias: detail.checked })
            }
          >
            Alias
          </Toggle>
        </FormField>
      )}

      {draft.isAlias ? (
        <SpaceBetween size="s">
          <Alert type="info">
            Simulated Alias target — stored locally in SQLite for console
            demonstration. No real AWS ELB, CloudFront, or S3 integration exists.
          </Alert>
          <ColumnLayout columns={2}>
            <FormField
              label="Route traffic to (Simulated endpoint preset)"
              errorText={aliasError}
            >
              <Select
                selectedOption={selectedAliasPreset}
                options={aliasPresetOptions}
                disabled={disabled}
                placeholder="Choose a simulated target or enter custom below"
                onChange={({ detail }) => {
                  const chosen = MOCK_ALIAS_TARGETS.find(
                    (t) => t.value === detail.selectedOption.value
                  );
                  if (chosen) {
                    onChange({
                      ...draft,
                      aliasDnsName: chosen.value,
                      aliasHostedZoneId: chosen.hostedZoneId,
                    });
                  }
                }}
              />
            </FormField>
            <FormField label="Target hosted zone ID">
              <Input
                value={draft.aliasHostedZoneId}
                disabled={disabled}
                placeholder="Z2FDTNDATAQYW2"
                onChange={({ detail }) =>
                  onChange({ ...draft, aliasHostedZoneId: detail.value })
                }
              />
            </FormField>
          </ColumnLayout>
          <FormField label="Alias target DNS name">
            <Input
              value={draft.aliasDnsName}
              disabled={disabled}
              placeholder="d111111abcdef8.cloudfront.net."
              onChange={({ detail }) =>
                onChange({ ...draft, aliasDnsName: detail.value })
              }
            />
          </FormField>
          <Checkbox
            checked={draft.evaluateTargetHealth}
            disabled={disabled}
            onChange={({ detail }) =>
              onChange({ ...draft, evaluateTargetHealth: detail.checked })
            }
          >
            Evaluate target health
          </Checkbox>
        </SpaceBetween>
      ) : (
        <ColumnLayout columns={2}>
          <FormField
            label="Value"
            info={
              onOpenInfo ? (
                <Link variant="info" onFollow={onOpenInfo}>
                  Info
                </Link>
              ) : undefined
            }
            description={typeMeta.description}
            constraintText={
              typeMeta.multiValue
                ? "Enter multiple values on separate lines."
                : "Single value only."
            }
            errorText={valuesError}
          >
            <Textarea
              value={draft.valuesText}
              disabled={disabled}
              rows={typeMeta.multiValue ? 3 : 2}
              placeholder={typeMeta.placeholder}
              onChange={({ detail }) =>
                onChange({ ...draft, valuesText: detail.value })
              }
            />
          </FormField>

          <FormField
            label="TTL (seconds)"
            info={
              onOpenInfo ? (
                <Link variant="info" onFollow={onOpenInfo}>
                  Info
                </Link>
              ) : undefined
            }
            description="The amount of time that recursive resolvers cache information about this record."
            errorText={ttlError}
            controlId={`ttl-input-${draft.key}`}
          >
            <SpaceBetween size="xs">
              <Input
                controlId={`ttl-input-${draft.key}`}
                type="number"
                inputMode="numeric"
                value={draft.ttlText}
                disabled={disabled}
                placeholder="300"
                onChange={({ detail }) =>
                  onChange({ ...draft, ttlText: detail.value })
                }
              />
              <div className="aws-ttl-presets">
                {TTL_PRESET_OPTIONS.map((preset) => (
                  <Button
                    key={preset.value}
                    formAction="none"
                    variant="inline-link"
                    disabled={disabled}
                    onClick={() =>
                      onChange({ ...draft, ttlText: preset.value })
                    }
                  >
                    {preset.value}s
                  </Button>
                ))}
              </div>
            </SpaceBetween>
          </FormField>
        </ColumnLayout>
      )}

      <ColumnLayout columns={2}>
        <FormField
          label="Routing policy"
          info={
            onOpenInfo ? (
              <Link variant="info" onFollow={onOpenInfo}>
                Info
              </Link>
            ) : undefined
          }
          description="Choose how Route 53 responds to queries."
        >
          <Select
            selectedOption={selectedRoutingOption}
            options={routingOptions}
            disabled={disabled || isSystemRecord}
            onChange={({ detail }) => {
              const nextPolicy = (detail.selectedOption.value ??
                "SIMPLE") as RoutingPolicy;
              onChange({
                ...draft,
                routingPolicy: nextPolicy,
                setIdentifier:
                  nextPolicy === "SIMPLE" ? "" : draft.setIdentifier,
              });
            }}
          />
        </FormField>

        <FormField
          label={
            <span>
              Health check ID <i>- optional</i>
            </span>
          }
          description="Associate a Route 53 health check with this record."
        >
          <Select
            selectedOption={selectedHealthCheckOption}
            options={healthCheckOptions}
            disabled={disabled || isSystemRecord}
            onChange={({ detail }) =>
              onChange({
                ...draft,
                healthCheckId: detail.selectedOption.value ?? "",
              })
            }
          />
        </FormField>
      </ColumnLayout>

      {draft.routingPolicy !== "SIMPLE" && (
        <ColumnLayout columns={2}>
          <FormField
            label="Record ID (Set identifier)"
            description="Unique description differentiating records with the same name and type."
            errorText={setIdError}
          >
            <Input
              value={draft.setIdentifier}
              disabled={disabled}
              placeholder="e.g. primary-us-east"
              onChange={({ detail }) =>
                onChange({ ...draft, setIdentifier: detail.value })
              }
            />
          </FormField>

          {draft.routingPolicy === "WEIGHTED" && (
            <FormField
              label="Weight (0–255)"
              description="Simulated relative traffic weight."
            >
              <Input
                type="number"
                value={draft.routingWeight}
                disabled={disabled}
                onChange={({ detail }) =>
                  onChange({ ...draft, routingWeight: detail.value })
                }
              />
            </FormField>
          )}

          {draft.routingPolicy === "LATENCY" && (
            <FormField
              label="Region"
              description="Simulated AWS region for latency routing."
            >
              <Input
                value={draft.routingRegion}
                disabled={disabled}
                onChange={({ detail }) =>
                  onChange({ ...draft, routingRegion: detail.value })
                }
              />
            </FormField>
          )}

          {draft.routingPolicy === "FAILOVER" && (
            <FormField
              label="Failover record type"
              description="PRIMARY or SECONDARY."
            >
              <Select
                selectedOption={{
                  label: draft.routingFailover,
                  value: draft.routingFailover,
                }}
                options={[
                  { label: "PRIMARY", value: "PRIMARY" },
                  { label: "SECONDARY", value: "SECONDARY" },
                ]}
                disabled={disabled}
                onChange={({ detail }) =>
                  onChange({
                    ...draft,
                    routingFailover:
                      detail.selectedOption.value ?? "PRIMARY",
                  })
                }
              />
            </FormField>
          )}

          {draft.routingPolicy === "GEOLOCATION" && (
            <FormField
              label="Location"
              description="Simulated continent or country code."
            >
              <Input
                value={draft.routingGeo}
                disabled={disabled}
                onChange={({ detail }) =>
                  onChange({ ...draft, routingGeo: detail.value })
                }
              />
            </FormField>
          )}

          {draft.routingPolicy === "IP_BASED" && (
            <FormField
              label="CIDR block"
              description="Simulated client IP CIDR collection."
            >
              <Input
                value={draft.routingCidr}
                disabled={disabled}
                onChange={({ detail }) =>
                  onChange({ ...draft, routingCidr: detail.value })
                }
              />
            </FormField>
          )}

          {draft.routingPolicy === "MULTIVALUE" && (
            <Box padding={{ top: "m" }} color="text-body-secondary">
              Multivalue answer routing returns healthy records randomly in
              response to DNS queries.
            </Box>
          )}
        </ColumnLayout>
      )}
    </SpaceBetween>
  );
}

export function buildRoutingConfig(
  draft: RecordDraft
): Record<string, unknown> | null {
  switch (draft.routingPolicy) {
    case "WEIGHTED":
      return { weight: Number(draft.routingWeight) || 0 };
    case "LATENCY":
      return { region: draft.routingRegion.trim() || "us-east-1" };
    case "FAILOVER":
      return { failover: draft.routingFailover || "PRIMARY" };
    case "GEOLOCATION":
      return { location: draft.routingGeo.trim() || "Default" };
    case "IP_BASED":
      return { cidr: draft.routingCidr.trim() || "0.0.0.0/0" };
    default:
      return null;
  }
}
