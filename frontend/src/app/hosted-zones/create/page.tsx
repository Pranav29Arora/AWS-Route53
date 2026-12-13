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
import Select, { type SelectProps } from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Textarea from "@cloudscape-design/components/textarea";
import Tiles from "@cloudscape-design/components/tiles";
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
  const [zoneTier, setZoneTier] = useState<"STANDARD" | "ADVANCED">("STANDARD");
  const [tags, setTags] = useState<{ key: string; value: string }[]>([]);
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
              <Header
                variant="h2"
                description="A hosted zone is a container that holds information about how you want to route traffic for a domain, such as example.com, and its subdomains."
              >
                Hosted zone configuration
              </Header>
            }
          >
            <SpaceBetween size="l">
              <FormField
                label="Domain name"
                info={
                  <Link variant="info" onFollow={openTools}>
                    Info
                  </Link>
                }
                description="This is the name of the domain that you want to route traffic for."
                constraintText={'Valid characters: a-z, 0-9, ! " # $ % & \' ( ) * + , - / : ; < = > ? @ [ \\ ] ^ _ ` { | } . ~'}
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
                info={
                  <Link variant="info" onFollow={openTools}>
                    Info
                  </Link>
                }
                description="This value lets you distinguish hosted zones that have the same name."
                constraintText={`The description can have up to 256 characters. ${description.length}/256`}
              >
                <Textarea
                  value={description}
                  disabled={createMutation.isPending}
                  placeholder="The hosted zone is used for..."
                  rows={3}
                  onChange={({ detail }) => setDescription(detail.value)}
                />
              </FormField>

              <FormField
                label="Type"
                info={
                  <Link variant="info" onFollow={openTools}>
                    Info
                  </Link>
                }
                description="The type indicates whether you want to route traffic on the internet or in an Amazon VPC."
              >
                <Tiles
                  columns={2}
                  value={zoneType}
                  onChange={({ detail }) =>
                    setZoneType(detail.value as ZoneType)
                  }
                  items={[
                    {
                      value: "PUBLIC",
                      label: "Public hosted zone",
                      description:
                        "A public hosted zone determines how traffic is routed on the internet.",
                    },
                    {
                      value: "PRIVATE",
                      label: "Private hosted zone",
                      description:
                        "A private hosted zone determines how traffic is routed within an Amazon VPC.",
                    },
                  ]}
                />
              </FormField>

              <FormField
                label="Tier"
                description={
                  <span>
                    Choose the tier for this hosted zone. Advanced offers
                    additional features to protect your hosted zone from risky
                    changes.{" "}
                    <Link
                      external
                      href="https://aws.amazon.com/route53/pricing/"
                    >
                      View pricing
                    </Link>
                  </span>
                }
              >
                <Tiles
                  columns={2}
                  value={zoneTier}
                  onChange={({ detail }) =>
                    setZoneTier(detail.value as "STANDARD" | "ADVANCED")
                  }
                  items={[
                    {
                      value: "STANDARD",
                      label: "Standard",
                      description: (
                        <div>
                          <div>
                            A container for records that route traffic to your
                            domain and its subdomains. Includes:
                          </div>
                          <ul style={{ margin: "4px 0 0 16px", padding: 0 }}>
                            <li>Record set protection</li>
                            <li>Name server integrity checks</li>
                          </ul>
                        </div>
                      ),
                    },
                    {
                      value: "ADVANCED",
                      label: "Advanced",
                      description: (
                        <div>
                          <div>
                            Offers additional guardrails and resilience
                            features:
                          </div>
                          <ul style={{ margin: "4px 0 0 16px", padding: 0 }}>
                            <li>Record/delegation deletion checks</li>
                            <li>365 days of change history</li>
                          </ul>
                        </div>
                      ),
                    },
                  ]}
                />
              </FormField>
            </SpaceBetween>
          </Container>

          <Container
            header={
              <Header
                variant="h2"
                info={
                  <Link variant="info" onFollow={openTools}>
                    Info
                  </Link>
                }
                description="Apply tags to hosted zones to help organize and identify them."
              >
                Tags
              </Header>
            }
          >
            <SpaceBetween size="m">
              {tags.length === 0 ? (
                <Box color="text-body-secondary">
                  No tags associated with the resource.
                </Box>
              ) : (
                <SpaceBetween size="s">
                  {tags.map((tag, idx) => (
                    <ColumnLayout key={`tag-${idx}`} columns={3}>
                      <FormField label="Key">
                        <Input
                          value={tag.key}
                          placeholder="Environment"
                          disabled={createMutation.isPending}
                          onChange={({ detail }) =>
                            setTags((prev) =>
                              prev.map((t, i) =>
                                i === idx ? { ...t, key: detail.value } : t
                              )
                            )
                          }
                        />
                      </FormField>
                      <FormField label="Value - optional">
                        <Input
                          value={tag.value}
                          placeholder="production"
                          disabled={createMutation.isPending}
                          onChange={({ detail }) =>
                            setTags((prev) =>
                              prev.map((t, i) =>
                                i === idx ? { ...t, value: detail.value } : t
                              )
                            )
                          }
                        />
                      </FormField>
                      <FormField label="Action">
                        <Button
                          formAction="none"
                          disabled={createMutation.isPending}
                          onClick={() =>
                            setTags((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          Remove
                        </Button>
                      </FormField>
                    </ColumnLayout>
                  ))}
                </SpaceBetween>
              )}
              <SpaceBetween size="xxs">
                <div>
                  <Button
                    formAction="none"
                    disabled={createMutation.isPending || tags.length >= 50}
                    onClick={() =>
                      setTags((prev) => [...prev, { key: "", value: "" }])
                    }
                  >
                    Add tag
                  </Button>
                </div>
                <Box fontSize="body-s" color="text-body-secondary">
                  You can add up to {50 - tags.length} more tags.
                </Box>
              </SpaceBetween>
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
