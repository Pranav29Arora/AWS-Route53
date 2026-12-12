"use client";

import Box from "@cloudscape-design/components/box";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import { useNotifications } from "@/providers/NotificationProvider";

export function AwsConsoleFooter() {
  const { notify } = useNotifications();

  const handleInfoLink = (label: string, message: string) => {
    notify({
      type: "info",
      header: label,
      content: message,
    });
  };

  return (
    <footer
      id="aws-console-footer"
      className="aws-console-footer"
      aria-label="AWS Console footer"
    >
      <div className="aws-console-footer__inner">
        <SpaceBetween direction="horizontal" size="m">
          <Link
            variant="secondary"
            fontSize="body-s"
            onFollow={(event) => {
              event.preventDefault();
              handleInfoLink(
                "Console Feedback",
                "Local technical assignment clone — no telemetry is transmitted."
              );
            }}
            href="#feedback"
          >
            Feedback
          </Link>
          <Box fontSize="body-s" color="text-body-secondary">
            English (US)
          </Box>
        </SpaceBetween>

        <SpaceBetween direction="horizontal" size="m">
          <Link
            variant="secondary"
            fontSize="body-s"
            onFollow={(event) => {
              event.preventDefault();
              handleInfoLink(
                "Privacy Notice",
                "All hosted zones, DNS records, and sessions are stored locally in SQLite."
              );
            }}
            href="#privacy"
          >
            Privacy
          </Link>
          <Link
            variant="secondary"
            fontSize="body-s"
            onFollow={(event) => {
              event.preventDefault();
              handleInfoLink(
                "Terms",
                "Mock AWS Route 53 Console UI built with AWS Cloudscape Design System."
              );
            }}
            href="#terms"
          >
            Terms
          </Link>
          <Box fontSize="body-s" color="text-body-secondary">
            &copy; 2026, Amazon Web Services, Inc. or its affiliates (Mock Console).
          </Box>
        </SpaceBetween>
      </div>
    </footer>
  );
}
