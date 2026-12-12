"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import HelpPanel from "@cloudscape-design/components/help-panel";
import KeyValuePairs from "@cloudscape-design/components/key-value-pairs";
import SpaceBetween from "@cloudscape-design/components/space-between";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import { useRouter } from "next/navigation";
import { ConsoleShell } from "@/components/layout/ConsoleShell";
import { useNotifications } from "@/providers/NotificationProvider";

export interface PlaceholderServicePageProps {
  title: string;
  description: string;
  breadcrumbLabel: string;
  href: string;
  category: string;
  capabilities: { label: string; value: string }[];
  helpText: string;
}

export function PlaceholderServicePage({
  title,
  description,
  breadcrumbLabel,
  href,
  category,
  capabilities,
  helpText,
}: PlaceholderServicePageProps) {
  const router = useRouter();
  const { notify } = useNotifications();

  return (
    <ConsoleShell
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: breadcrumbLabel, href },
      ]}
      tools={
        <HelpPanel header={<h2>{title}</h2>}>
          <Box variant="p">{helpText}</Box>
        </HelpPanel>
      }
    >
      <SpaceBetween size="l">
        <Header
          variant="h1"
          description={description}
          actions={
            <SpaceBetween direction="horizontal" size="xs">
              <Button
                onClick={() =>
                  notify({
                    type: "info",
                    header: `${title} — Coming Soon`,
                    content: `This Route 53 section is a placeholder in the current console build. Use Hosted zones for full DNS workflows.`,
                  })
                }
              >
                Check status
              </Button>
              <Button
                variant="primary"
                onClick={() => router.push("/hosted-zones")}
              >
                Go to Hosted zones
              </Button>
            </SpaceBetween>
          }
        >
          {title}
        </Header>

        <Alert type="info" header="Coming soon in this Route 53 console clone">
          The <strong>{title}</strong> console view is included for complete
          Route 53 navigation parity. Core domain and DNS record management
          workflows are anchored under <strong>Hosted zones</strong>.
        </Alert>

        <Container
          header={
            <Header variant="h2" description={`Category: ${category}`}>
              Service capabilities overview
            </Header>
          }
        >
          <ColumnLayout columns={1} variant="text-grid">
            <KeyValuePairs
              columns={2}
              items={[
                {
                  label: "Availability status",
                  value: (
                    <StatusIndicator type="pending">
                      Placeholder module (Coming soon)
                    </StatusIndicator>
                  ),
                },
                {
                  label: "Console scope",
                  value: "Global",
                },
                ...capabilities,
              ]}
            />
          </ColumnLayout>
        </Container>
      </SpaceBetween>
    </ConsoleShell>
  );
}
