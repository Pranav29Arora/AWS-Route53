"use client";

import { useNotifications } from "@/providers/NotificationProvider";

function CloudShellIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="1.5"
        y="2"
        width="13"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M4.5 6L7 8L4.5 10"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 10.2H11.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AgentToolkitIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="1.5"
        y="2.5"
        width="13"
        height="11"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M1.5 5.5H14.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="6.8" y="4.5" width="2.4" height="2.2" fill="currentColor" rx="0.4" />
    </svg>
  );
}

function MobileAppIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M9.5 2H5C4.17 2 3.5 2.67 3.5 3.5V12.5C3.5 13.33 4.17 14 5 14H10C10.83 14 11.5 13.33 11.5 12.5V8.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M6.5 11.8H8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M12.5 1.5V6.5M12.5 6.5L10.5 4.5M12.5 6.5L14.5 4.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
        <div className="aws-console-footer__group">
          <button
            type="button"
            className="aws-console-footer__item"
            onClick={() => {
              window.dispatchEvent(new CustomEvent("r53-toggle-cloudshell"));
            }}
          >
            <CloudShellIcon />
            <span>CloudShell</span>
          </button>
          <button
            type="button"
            className="aws-console-footer__item"
            onClick={() =>
              handleInfoLink(
                "Agent Toolkit for AWS",
                "Local development console — no real AWS CLI/SDK session."
              )
            }
          >
            <AgentToolkitIcon />
            <span>Agent Toolkit for AWS</span>
          </button>
          <button
            type="button"
            className="aws-console-footer__item"
            onClick={() =>
              handleInfoLink(
                "Feedback",
                "Local technical assignment clone — no telemetry is transmitted."
              )
            }
          >
            <span>Feedback</span>
          </button>
          <button
            type="button"
            className="aws-console-footer__item"
            onClick={() =>
              handleInfoLink(
                "Console mobile app",
                "AWS Console Mobile App preview — local technical assignment clone."
              )
            }
          >
            <MobileAppIcon />
            <span>Console mobile app</span>
          </button>
        </div>

        <div className="aws-console-footer__group">
          <span className="aws-console-footer__copyright">
            &copy; 2026, Amazon Web Services, Inc. or its affiliates.
          </span>
          <button
            type="button"
            className="aws-console-footer__item"
            onClick={() =>
              handleInfoLink(
                "Privacy",
                "All hosted zones, DNS records, and sessions are stored locally in SQLite."
              )
            }
          >
            Privacy
          </button>
          <button
            type="button"
            className="aws-console-footer__item"
            onClick={() =>
              handleInfoLink(
                "Terms",
                "Mock AWS Route 53 Console UI built with AWS Cloudscape Design System."
              )
            }
          >
            Terms
          </button>
          <button
            type="button"
            className="aws-console-footer__item"
            onClick={() =>
              handleInfoLink(
                "Cookie preferences",
                "Uses a first-party HttpOnly session cookie (r53_session) and CSRF cookie (r53_csrf)."
              )
            }
          >
            Cookie preferences
          </button>
        </div>
      </div>
    </footer>
  );
}
