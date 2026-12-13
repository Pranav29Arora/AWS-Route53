"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Container from "@cloudscape-design/components/container";
import Form from "@cloudscape-design/components/form";
import Header from "@cloudscape-design/components/header";
import HelpPanel from "@cloudscape-design/components/help-panel";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ConsoleShell,
  useConsoleTools,
} from "@/components/layout/ConsoleShell";
import {
  buildRoutingConfig,
  createEmptyRecordDraft,
  DnsRecordFormFields,
  type RecordDraft,
} from "@/components/records/DnsRecordFormFields";
import { useBatchCreateDnsRecords } from "@/hooks/useDnsRecords";
import { useHostedZoneDetail } from "@/hooks/useHostedZones";
import { useNotifications } from "@/providers/NotificationProvider";
import { ApiClientError } from "@/services/apiClient";
import type { CreateDnsRecordPayload } from "@/types/dnsRecord";
import {
  parseValuesText,
  previewRecordFqdn,
  validateRecordNameClient,
  validateRecordValuesClient,
} from "@/utils/dnsValidation";

interface DraftErrors {
  name?: string;
  values?: string;
  ttl?: string;
  setId?: string;
  alias?: string;
}

function QuickCreateRecordsContent({ zoneId }: { zoneId: string }) {
  const router = useRouter();
  const { openTools } = useConsoleTools();
  const { notify } = useNotifications();
  const zoneQuery = useHostedZoneDetail(zoneId);
  const batchMutation = useBatchCreateDnsRecords(zoneId);

  const [drafts, setDrafts] = useState<RecordDraft[]>(() => [
    createEmptyRecordDraft("0"),
  ]);
  const [errorsByKey, setErrorsByKey] = useState<Record<string, DraftErrors>>(
    {}
  );
  const [formError, setFormError] = useState<string | null>(null);

  if (zoneQuery.isLoading) {
    return (
      <Box textAlign="center" padding={{ top: "xxxl" }}>
        <SpaceBetween size="s" alignItems="center">
          <Spinner size="large" />
          <Box color="text-body-secondary">Loading hosted zone...</Box>
        </SpaceBetween>
      </Box>
    );
  }

  const zone = zoneQuery.data;
  if (zoneQuery.isError || !zone) {
    return (
      <Alert
        type="error"
        header="Hosted zone unavailable"
        action={
          <Button onClick={() => router.push("/hosted-zones")}>
            Back to Hosted zones
          </Button>
        }
      >
        {zoneQuery.error?.message ?? "Hosted zone not found."}
      </Alert>
    );
  }

  const handleUpdateDraft = (index: number, next: RecordDraft) => {
    setDrafts((prev) => prev.map((d, i) => (i === index ? next : d)));
    setErrorsByKey((prev) => {
      if (!prev[next.key]) return prev;
      const copy = { ...prev };
      delete copy[next.key];
      return copy;
    });
    if (formError) setFormError(null);
  };

  const handleAddRecord = () => {
    setDrafts((prev) => [
      ...prev,
      createEmptyRecordDraft(String(prev.length + 1)),
    ]);
  };

  const handleRemoveRecord = (index: number) => {
    setDrafts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const nextErrors: Record<string, DraftErrors> = {};
    const payloads: CreateDnsRecordPayload[] = [];

    for (const draft of drafts) {
      const rowErr: DraftErrors = {};
      const nameErr = validateRecordNameClient(draft.name, zone.name);
      if (nameErr) rowErr.name = nameErr;

      const fqdn = previewRecordFqdn(draft.name, zone.name);
      const parsedValues = parseValuesText(draft.valuesText);

      if (draft.recordType === "CNAME" && fqdn === zone.name.toLowerCase()) {
        rowErr.name =
          "CNAME records cannot be created at the root zone apex. Enter a subdomain such as www.";
      }

      if (draft.isAlias) {
        if (!draft.aliasDnsName.trim() || !draft.aliasHostedZoneId.trim()) {
          rowErr.alias =
            "Alias target DNS name and hosted zone ID are required.";
        }
      } else {
        const valErr = validateRecordValuesClient(
          draft.recordType,
          parsedValues,
          fqdn,
          zone.name
        );
        if (valErr) rowErr.values = valErr;

        const ttlNum = Number(draft.ttlText);
        if (
          !draft.ttlText.trim() ||
          !Number.isInteger(ttlNum) ||
          ttlNum < 0 ||
          ttlNum > 2_147_483_647
        ) {
          rowErr.ttl = "TTL must be an integer between 0 and 2147483647.";
        }
      }

      if (draft.routingPolicy !== "SIMPLE" && !draft.setIdentifier.trim()) {
        rowErr.setId = "Set identifier is required for non-simple routing.";
      }

      if (Object.keys(rowErr).length > 0) {
        nextErrors[draft.key] = rowErr;
      } else {
        payloads.push({
          name: draft.name.trim(),
          record_type: draft.recordType,
          values: draft.isAlias ? [] : parsedValues,
          ttl: draft.isAlias ? null : Number(draft.ttlText),
          routing_policy: draft.routingPolicy,
          is_alias: draft.isAlias,
          alias_target: draft.isAlias
            ? {
                hosted_zone_id: draft.aliasHostedZoneId.trim(),
                dns_name: draft.aliasDnsName.trim(),
                evaluate_target_health: draft.evaluateTargetHealth,
              }
            : null,
          set_identifier:
            draft.routingPolicy === "SIMPLE"
              ? null
              : draft.setIdentifier.trim(),
          health_check_id: draft.healthCheckId || null,
          routing_config: buildRoutingConfig(draft),
        });
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrorsByKey(nextErrors);
      setFormError("Fix the highlighted validation errors before submitting.");
      return;
    }

    try {
      const created = await batchMutation.mutateAsync(payloads);
      notify({
        type: "success",
        header: `Created ${created.length} DNS record${created.length === 1 ? "" : "s"}`,
        content: `Successfully added record${created.length === 1 ? "" : "s"} to ${zone.name}.`,
      });
      router.push(`/hosted-zones/${zoneId}`);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to create DNS records.";
      setFormError(message);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate>
      <Form
        header={
          <Header
            variant="h1"
            info={
              <Link variant="info" onFollow={openTools}>
                Info
              </Link>
            }
            description={`Quick create one or more DNS records in hosted zone ${zone.name} (${zone.id}).`}
          >
            Quick create record
          </Header>
        }
        actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button
              formAction="none"
              variant="link"
              disabled={batchMutation.isPending}
              onClick={() => router.push(`/hosted-zones/${zoneId}`)}
            >
              Cancel
            </Button>
            <Button
              formAction="submit"
              variant="primary"
              loading={batchMutation.isPending}
              disabled={batchMutation.isPending}
            >
              Create records
            </Button>
          </SpaceBetween>
        }
        errorText={formError}
      >
        <SpaceBetween size="l">
          {drafts.map((draft, index) => {
            const errs = errorsByKey[draft.key] ?? {};
            return (
              <Container
                key={draft.key}
                header={
                  <Header
                    variant="h2"
                    actions={
                      drafts.length > 1 ? (
                        <Button
                          formAction="none"
                          disabled={batchMutation.isPending}
                          onClick={() => handleRemoveRecord(index)}
                        >
                          Remove
                        </Button>
                      ) : undefined
                    }
                  >
                    Record {index + 1}
                  </Header>
                }
              >
                <DnsRecordFormFields
                  draft={draft}
                  zoneName={zone.name}
                  disabled={batchMutation.isPending}
                  nameError={errs.name}
                  valuesError={errs.values}
                  ttlError={errs.ttl}
                  setIdError={errs.setId}
                  aliasError={errs.alias}
                  onOpenInfo={openTools}
                  onChange={(next) => handleUpdateDraft(index, next)}
                />
              </Container>
            );
          })}

          <div>
            <Button
              formAction="none"
              iconName="add-plus"
              disabled={batchMutation.isPending || drafts.length >= 20}
              onClick={handleAddRecord}
            >
              Add another record
            </Button>
          </div>
        </SpaceBetween>
      </Form>
    </form>
  );
}

export default function CreateRecordPage() {
  const params = useParams<{ zoneId: string }>();
  const zoneId = params.zoneId ?? "";
  const zoneQuery = useHostedZoneDetail(zoneId);
  const zoneTitle = zoneQuery.data?.name ?? zoneId;

  return (
    <ConsoleShell
      contentType="form"
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Hosted zones", href: "/hosted-zones" },
        { text: zoneTitle, href: `/hosted-zones/${zoneId}` },
        {
          text: "Create record",
          href: `/hosted-zones/${zoneId}/records/create`,
        },
      ]}
      tools={
        <HelpPanel header={<h2>Quick create record</h2>}>
          <SpaceBetween size="s">
            <Box variant="p">
              Enter a subdomain name or leave <strong>Record name</strong> blank
              to create a record at the root domain apex.
            </Box>
            <Box variant="p">
              Use <strong>Add another record</strong> to create multiple record
              sets in one atomic transaction.
            </Box>
            <Box variant="p">
              <strong>CNAME</strong> records cannot be created at the root
              domain apex and cannot share a record name with other record
              types.
            </Box>
          </SpaceBetween>
        </HelpPanel>
      }
    >
      <QuickCreateRecordsContent zoneId={zoneId} />
    </ConsoleShell>
  );
}
