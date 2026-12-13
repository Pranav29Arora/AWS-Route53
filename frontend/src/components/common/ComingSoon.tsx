"use client";

import Box from "@cloudscape-design/components/box";
import type { BreadcrumbGroupProps } from "@cloudscape-design/components/breadcrumb-group";
import Button from "@cloudscape-design/components/button";
import Container from "@cloudscape-design/components/container";
import ContentLayout from "@cloudscape-design/components/content-layout";
import Header from "@cloudscape-design/components/header";
import HelpPanel from "@cloudscape-design/components/help-panel";
import SpaceBetween from "@cloudscape-design/components/space-between";
import { useRouter } from "next/navigation";
import { ConsoleShell } from "@/components/layout/ConsoleShell";

export interface ComingSoonProps {
  title: string;
  description: string;
  breadcrumbs: BreadcrumbGroupProps.Item[];
  helpText?: string;
}

export function ComingSoon({
  title,
  description,
  breadcrumbs,
  helpText,
}: ComingSoonProps) {
  const router = useRouter();

  return (
    <ConsoleShell
      breadcrumbs={breadcrumbs}
      tools={
        <HelpPanel header={<h2>{title}</h2>}>
          <Box variant="p">{helpText ?? description}</Box>
        </HelpPanel>
      }
    >
      <ContentLayout
        header={
          <Header variant="h1" description={description}>
            {title}
          </Header>
        }
      >
        <Container header={<Header variant="h2">Coming Soon</Header>}>
          <SpaceBetween size="m">
            <Box variant="p">{description}</Box>
            <Box variant="p" color="text-body-secondary">
              This feature is not included in the current implementation.
            </Box>
            <div>
              <Button
                variant="primary"
                onClick={() => router.push("/hosted-zones")}
              >
                Go to Hosted Zones
              </Button>
            </div>
          </SpaceBetween>
        </Container>
      </ContentLayout>
    </ConsoleShell>
  );
}
