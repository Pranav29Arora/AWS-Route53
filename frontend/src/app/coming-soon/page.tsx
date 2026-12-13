"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  "contact-us": {
    title: "Contact AWS Sales & Support",
    subtitle:
      "Speak with an AWS specialist about DNS architecture, enterprise support, or Route 53 pricing.",
  },
  "aws-marketplace": {
    title: "AWS Marketplace",
    subtitle:
      "Find, test, buy, and deploy third-party software, data, and services that run on AWS.",
  },
  "support-center": {
    title: "AWS Support Center",
    subtitle: "Manage support cases and technical inquiries.",
  },
  documentation: {
    title: "AWS Documentation",
    subtitle: "User guides, developer guides, API references, and tutorials.",
  },
  "knowledge-center": {
    title: "AWS Knowledge Center",
    subtitle: "Answers to the most frequent AWS technical questions.",
  },
  "support-overview": {
    title: "AWS Support Overview",
    subtitle: "Compare Basic, Developer, Business, and Enterprise Support plans.",
  },
  repost: {
    title: "AWS re:Post",
    subtitle: "Community-driven Q&A for AWS builders.",
  },
  "account-settings": {
    title: "Account Settings",
    subtitle: "Manage your AWS account contact details, regions, and preferences.",
  },
  billing: {
    title: "Billing & Cost Management",
    subtitle: "Monitor AWS usage, budgets, invoices, and payment methods.",
  },
  "security-credentials": {
    title: "Security Credentials",
    subtitle: "Manage IAM access keys, MFA devices, and account security.",
  },
  "health-dashboard": {
    title: "AWS Personal Health Dashboard",
    subtitle: "View service health alerts and scheduled maintenance events.",
  },
  "root-signin": {
    title: "Root User Email Sign-In",
    subtitle:
      "Root user email sign-in is coming soon. Please sign in using your IAM username or email on the main IAM user sign-in card.",
  },
  "create-aws-account": {
    title: "Create a New AWS Account",
    subtitle:
      "Classic AWS account creation from this link is coming soon. Use Create an AWS account from the Route 53 landing page to register a local account.",
  },
  "oauth-google": {
    title: "Sign in with Google",
    subtitle: "Third-party Google OAuth integration is coming soon.",
  },
  "oauth-github": {
    title: "Sign in with GitHub",
    subtitle: "Third-party GitHub OAuth integration is coming soon.",
  },
  "oauth-apple": {
    title: "Sign in with Apple",
    subtitle: "Third-party Apple OAuth integration is coming soon.",
  },
  "oauth-amazon": {
    title: "Sign in with Amazon",
    subtitle: "Third-party Amazon OAuth integration is coming soon.",
  },
  "having-trouble": {
    title: "Having Trouble Signing In?",
    subtitle: "Account recovery and password reset assistance is coming soon.",
  },
};

function ComingSoonContent() {
  const searchParams = useSearchParams();
  const pageKey = searchParams.get("page") ?? "";
  const meta = PAGE_META[pageKey] ?? {
    title: "Coming Soon",
    subtitle: "This AWS experience is not included in this local Route 53 clone.",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f7f6f4",
        color: "#13100b",
        fontFamily:
          '"Amazon Ember", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          background: "#13100b",
          color: "#ffffff",
          height: 52,
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link
          href="/"
          style={{
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: 16,
          }}
        >
          aws &nbsp;|&nbsp; Amazon Route 53
        </Link>
        <Link
          href="/login"
          style={{
            background: "#ffffff",
            color: "#13100b",
            textDecoration: "none",
            fontSize: 13,
            fontWeight: 700,
            padding: "7px 16px",
            borderRadius: 20,
          }}
        >
          Sign in to Console
        </Link>
      </header>

      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px",
        }}
      >
        <div
          style={{
            maxWidth: 560,
            width: "100%",
            background: "#ffffff",
            border: "1px solid #d7d3ca",
            borderRadius: 16,
            padding: "40px 36px",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.06)",
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: "#0972d3",
              background: "#f2f8fd",
              border: "1px solid #b8d8f8",
              borderRadius: 12,
              padding: "4px 12px",
              marginBottom: 16,
            }}
          >
            Coming soon
          </span>
          <h1
            style={{
              fontSize: 28,
              lineHeight: 1.25,
              fontWeight: 700,
              margin: "0 0 12px",
              color: "#13100b",
            }}
          >
            {meta.title}
          </h1>
          <p
            style={{
              fontSize: 15,
              lineHeight: 1.6,
              color: "#4a463f",
              margin: "0 0 28px",
            }}
          >
            {meta.subtitle}
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link
              href="/"
              style={{
                background: "#161d26",
                color: "#ffffff",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 700,
                padding: "10px 22px",
                borderRadius: 24,
              }}
            >
              Back to Amazon Route 53
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ComingSoonPage() {
  return (
    <Suspense fallback={null}>
      <ComingSoonContent />
    </Suspense>
  );
}
