"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import Container from "@cloudscape-design/components/container";
import Form from "@cloudscape-design/components/form";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import HelpPanel from "@cloudscape-design/components/help-panel";
import Input from "@cloudscape-design/components/input";
import Link from "@cloudscape-design/components/link";
import RadioGroup from "@cloudscape-design/components/radio-group";
import Select, { type SelectProps } from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Textarea from "@cloudscape-design/components/textarea";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ConsoleShell,
  useConsoleTools,
} from "@/components/layout/ConsoleShell";
import { useCreateHostedZone } from "@/hooks/useHostedZones";
import { useNotifications } from "@/providers/NotificationProvider";
import { ApiClientError } from "@/services/apiClient";
import type { ZoneType } from "@/types/hostedZone";

const AWS_REGION_OPTIONS: SelectProps.Option[] = [
  { label: "US East (N. Virginia) us-east-1", value: "us-east-1" },
  { label: "US East (Ohio) us-east-2", value: "us-east-2" },
  { label: "US West (Oregon) us-west-2", value: "us-west-2" },
  { label: "Europe (Ireland) eu-west-1", value: "eu-west-1" },
  { label: "Asia Pacific (Mumbai) ap-south-1", value: "ap-south-1" },
  { label: "Asia Pacific (Singapore) ap-southeast-1", value: "ap-southeast-1" },
];

function validateDomainInput(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase().replace(/\.$/, "");
  if (!cleaned) {
    return "Domain name is required.";
  }
  if (!cleaned.includes(".") || cleaned.includes("..")) {
    return "Enter a valid domain name (for example, example.com). Top-level domains like .com are not allowed.";
  }
  const labelRe = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  if (cleaned.length > 253 || cleaned.split(".").some((l) => !labelRe.test(l))) {
    return "Each domain label must be 1–63 lowercase alphanumeric characters or hyphens (not starting/ending with a hyphen).";
  }
  return null;
}

function CreateHostedZoneFormContent() {
  const router = useRouter();
  const { openTools } = useConsoleTools();
  const { notify } = useNotifications();
  const createMutation = useCreateHostedZone();

  const [domainName, setDomainName] = useState("");
  const [description, setDescription] = useState("");
  const [zoneType, setZoneType] = useState<ZoneType>("PUBLIC");
  const [vpcRegion, setVpcRegion] = useState<SelectProps.Option>(
    AWS_REGION_OPTIONS[0]
  );
  const [vpcId, setVpcId] = useState("vpc-0a1b2c3d4e5f67890");
  const [domainError, setDomainError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const domainValidation = validateDomainInput(domainName);
    if (domainValidation) {
      setDomainError(domainValidation);
      return;
    }

    if (description.length > 256) {
      setFormError("Description must be 256 characters or fewer.");
      return;
    }

    if (zoneType === "PRIVATE" && !vpcId.trim()) {
      setFormError("Enter a mock VPC ID to associate with this private hosted zone.");
      return;
    }

    try {
      const created = await createMutation.mutateAsync({
        name: domainName.trim(),
        zone_type: zoneType,
        description: description.trim() ? description.trim() : null,
        vpc_id: zoneType === "PRIVATE" ? vpcId.trim() : null,
        vpc_region:
          zoneType === "PRIVATE" ? (vpcRegion.value ?? "us-east-1") : null,
      });

      notify({
        type: "success",
        header: `Hosted zone ${created.name} created`,
        content: `Hosted zone ID: ${created.id}. Default NS and SOA records were provisioned automatically.`,
      });
      router.push(`/hosted-zones/${created.id}`);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to create hosted zone.";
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
            description="A hosted zone is a container for records, and records contain information about how you want to route traffic for a specific domain, such as example.com, and its subdomains."
          >
            Create hosted zone
          </Header>
        }
        actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button
              formAction="none"
              variant="link"
              disabled={createMutation.isPending}
              onClick={() => router.push("/hosted-zones")}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              formAction="submit"
              loading={createMutation.isPending}
              disabled={createMutation.isPending}
            >
              Create hosted zone
            </Button>
          </SpaceBetween>
        }
        errorText={formError}
      >
        <SpaceBetween size="l">
          <Container
            header={
              <Header variant="h2">Hosted zone configuration</Header>
            }
          >
            <SpaceBetween size="l">
              <FormField
                label="Domain name"
                description="Enter the name of the domain that you want to route traffic for. You can't create a hosted zone for a top-level domain (such as .com)."
                constraintText="For example: example.com or app.example.com"
                errorText={domainError}
              >
                <Input
                  value={domainName}
                  disabled={createMutation.isPending}
                  placeholder="example.com"
                  onChange={({ detail }) => {
                    setDomainName(detail.value);
                    if (domainError) setDomainError(null);
                    if (formError) setFormError(null);
                  }}
                />
              </FormField>

              <FormField
                label={
                  <span>
                    Description <i>- optional</i>
                  </span>
                }
                description="Add a comment or notes about how you intend to use this hosted zone."
                constraintText={`${description.length}/256 characters`}
              >
                <Textarea
                  value={description}
                  disabled={createMutation.isPending}
                  placeholder="Primary production domain"
                  rows={3}
                  onChange={({ detail }) => setDescription(detail.value)}
                />
              </FormField>

              <FormField
                label="Type"
                description="Choose whether you want to route traffic on the internet or within an Amazon VPC. You can't change the type after creation."
              >
                <RadioGroup
                  value={zoneType}
                  onChange={({ detail }) =>
                    setZoneType(detail.value as ZoneType)
                  }
                  items={[
                    {
                      value: "PUBLIC",
                      label: "Public hosted zone",
                      description:
                        "Route traffic on the internet. Route 53 automatically assigns 4 name servers and creates default NS and SOA records.",
                    },
                    {
                      value: "PRIVATE",
                      label: "Private hosted zone",
                      description:
                        "Route traffic within one or more Amazon VPCs (simulated locally for demonstration).",
                    },
                  ]}
                />
              </FormField>
            </SpaceBetween>
          </Container>

          {zoneType === "PRIVATE" && (
            <Container
              header={
                <Header
                  variant="h2"
                  description="Associate this private hosted zone with a simulated Amazon VPC"
                >
                  VPCs to associate with the hosted zone
                </Header>
              }
            >
              <SpaceBetween size="m">
                <Alert type="info">
                  Mock VPC association: these values are stored locally in
                  SQLite for demonstration only. No real AWS VPC connection is
                  performed.
                </Alert>

                <ColumnLayout columns={2}>
                  <FormField
                    label="Region"
                    description="AWS region of the mock VPC"
                  >
                    <Select
                      selectedOption={vpcRegion}
                      options={AWS_REGION_OPTIONS}
                      disabled={createMutation.isPending}
                      onChange={({ detail }) =>
                        setVpcRegion(detail.selectedOption)
                      }
                    />
                  </FormField>

                  <FormField
                    label="VPC ID"
                    description="Identifier of the mock VPC (e.g. vpc-0a1b2c3d4e5f67890)"
                  >
                    <Input
                      value={vpcId}
                      disabled={createMutation.isPending}
                      placeholder="vpc-0a1b2c3d4e5f67890"
                      onChange={({ detail }) => setVpcId(detail.value)}
                    />
                  </FormField>
                </ColumnLayout>
              </SpaceBetween>
            </Container>
          )}
        </SpaceBetween>
      </Form>
    </form>
  );
}

export default function CreateHostedZonePage() {
  return (
    <ConsoleShell
      contentType="form"
      maxContentWidth={960}
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Hosted zones", href: "/hosted-zones" },
        { text: "Create hosted zone", href: "/hosted-zones/create" },
      ]}
      tools={
        <HelpPanel header={<h2>Create hosted zone</h2>}>
          <SpaceBetween size="s">
            <Box variant="p">
              When you create a hosted zone, Route 53 automatically creates a
              name server (<code>NS</code>) record and a start of authority (
              <code>SOA</code>) record for the zone.
            </Box>
            <Box variant="p">
              You can create multiple hosted zones with the same domain name if
              you need separate configurations or split-horizon public/private
              DNS.
            </Box>
          </SpaceBetween>
        </HelpPanel>
      }
    >
      <CreateHostedZoneFormContent />
    </ConsoleShell>
  );
}
