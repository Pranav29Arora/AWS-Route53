"use client";

import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import { ConsoleShell } from "@/components/layout/ConsoleShell";
import { useNotifications } from "@/providers/NotificationProvider";

export default function ProfilesPage() {
  const { notify } = useNotifications();

  return (
    <ConsoleShell
      breadcrumbs={[
        { text: "Route 53", href: "/dashboard" },
        { text: "Profiles", href: "/profiles" },
      ]}
      disableContentPaddings
    >
      <div>
        {/* Dark Hero Banner matching AWS Route 53 Profiles */}
        <div
          style={{
            background: "#13100b",
            color: "#ffffff",
            padding: "36px 40px 56px",
          }}
        >
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            <div style={{ fontSize: 13, color: "#d5dbdb", marginBottom: 12 }}>
              Network &amp; Content Delivery
            </div>
            <h1
              style={{
                fontSize: 36,
                fontWeight: 700,
                lineHeight: 1.2,
                margin: "0 0 8px",
                color: "#ffffff",
              }}
            >
              Amazon Route 53 Profiles
            </h1>
            <div
              style={{
                fontSize: 28,
                fontWeight: 400,
                lineHeight: 1.25,
                color: "#f9f9f9",
                maxWidth: 640,
              }}
            >
              Manage Route 53 configurations across VPCs and AWS accounts
            </div>
          </div>
        </div>

        {/* Main 2-column content overlapping hero right cards */}
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 40px 48px",
            display: "grid",
            gridTemplateColumns: "1fr 310px",
            gap: 28,
            alignItems: "start",
          }}
        >
          {/* Left: How it works architecture diagram */}
          <div style={{ paddingTop: 28 }}>
            <h2
              style={{
                fontSize: 20,
                fontWeight: 700,
                margin: "0 0 14px",
                color: "#161512",
              }}
            >
              How it works
            </h2>
            <Container>
              <svg
                viewBox="0 0 680 260"
                width="100%"
                aria-label="Route 53 Profiles architecture diagram"
              >
                <defs>
                  <marker
                    id="arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 8 5 L 0 9 z" fill="#6f6b63" />
                  </marker>
                </defs>
                {/* AWS account 1 */}
                <g transform="translate(26, 98)">
                  <circle cx="24" cy="14" r="9" fill="none" stroke="#6f6b63" strokeWidth="1.4" />
                  <path d="M8 38c3-9 9-13 16-13s13 4 16 13" fill="none" stroke="#6f6b63" strokeWidth="1.4" />
                  <text x="24" y="54" textAnchor="middle" fontSize="11" fill="#201e1b">
                    AWS account 1
                  </text>
                </g>

                {/* Resource boxes */}
                {[
                  { y: 26, label: "Private hosted zones" },
                  { y: 78, label: "DNS Firewall rule groups" },
                  { y: 130, label: "Resolver rules" },
                  { y: 182, label: "DNSSEC configurations" },
                ].map((box) => (
                  <g key={box.label}>
                    <rect
                      x="110"
                      y={box.y}
                      width="130"
                      height="32"
                      rx="2"
                      fill="#ffffff"
                      stroke="#d7d3ca"
                    />
                    <text
                      x="175"
                      y={box.y + 20}
                      textAnchor="middle"
                      fontSize="10.5"
                      fill="#201e1b"
                    >
                      {box.label}
                    </text>
                    <line
                      x1="78"
                      y1="120"
                      x2="108"
                      y2={box.y + 16}
                      stroke="#949088"
                      strokeWidth="1"
                      markerEnd="url(#arrow)"
                    />
                    <line
                      x1="240"
                      y1={box.y + 16}
                      x2="278"
                      y2="120"
                      stroke="#949088"
                      strokeWidth="1"
                      markerEnd="url(#arrow)"
                    />
                  </g>
                ))}

                {/* Center Profiles Box */}
                <rect
                  x="282"
                  y="62"
                  width="126"
                  height="118"
                  rx="2"
                  fill="#ffffff"
                  stroke="#d7d3ca"
                />
                <rect x="282" y="62" width="126" height="3" fill="#ff9900" />
                <polygon
                  points="345,76 364,84 360,104 345,112 330,104 326,84"
                  fill="none"
                  stroke="#5c4ee5"
                  strokeWidth="1.8"
                />
                <circle cx="345" cy="94" r="7" fill="none" stroke="#5c4ee5" strokeWidth="1.5" />
                <text x="345" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="#201e1b">
                  Profiles
                </text>
                <text x="345" y="144" textAnchor="middle" fontSize="9.5" fill="#5f5b53">
                  Share DNS configurations
                </text>
                <text x="345" y="156" textAnchor="middle" fontSize="9.5" fill="#5f5b53">
                  across VPCs and AWS
                </text>
                <text x="345" y="168" textAnchor="middle" fontSize="9.5" fill="#5f5b53">
                  accounts
                </text>

                {/* Right target accounts & VPCs */}
                <line x1="408" y1="100" x2="540" y2="50" stroke="#949088" strokeWidth="1" markerEnd="url(#arrow)" />
                <line x1="408" y1="120" x2="452" y2="120" stroke="#949088" strokeWidth="1" markerEnd="url(#arrow)" />
                <line x1="408" y1="140" x2="452" y2="205" stroke="#949088" strokeWidth="1" markerEnd="url(#arrow)" />

                {[
                  { x: 544, y: 18, label: "VPC 1" },
                  { x: 544, y: 50, label: "VPC 2" },
                  { x: 544, y: 82, label: "VPC ..." },
                ].map((v) => (
                  <g key={v.label}>
                    <rect x={v.x} y={v.y} width="96" height="24" rx="2" fill="#ffffff" stroke="#d7d3ca" />
                    <text x={v.x + 48} y={v.y + 15} textAnchor="middle" fontSize="10" fill="#201e1b">
                      {v.label}
                    </text>
                  </g>
                ))}

                {[
                  { y: 108, acct: "AWS account 2" },
                  { y: 184, acct: "AWS account 3" },
                ].map((a) => (
                  <g key={a.acct} transform={`translate(458, ${a.y})`}>
                    <circle cx="24" cy="12" r="8" fill="none" stroke="#6f6b63" strokeWidth="1.3" />
                    <path d="M10 32c3-8 8-11 14-11s11 3 14 11" fill="none" stroke="#6f6b63" strokeWidth="1.3" />
                    <text x="24" y="46" textAnchor="middle" fontSize="10" fill="#201e1b">
                      {a.acct}
                    </text>
                  </g>
                ))}

                {[
                  { y: 132, label: "VPC 1" },
                  { y: 162, label: "VPC 2" },
                  { y: 192, label: "VPC ..." },
                  { y: 222, label: "VPC ..." },
                ].map((v, i) => (
                  <g key={`${v.label}-${i}`}>
                    <rect x="556" y={v.y} width="84" height="22" rx="2" fill="#ffffff" stroke="#d7d3ca" />
                    <text x="598" y={v.y + 14} textAnchor="middle" fontSize="10" fill="#201e1b">
                      {v.label}
                    </text>
                  </g>
                ))}
              </svg>
            </Container>

            <h2
              style={{
                fontSize: 20,
                fontWeight: 700,
                margin: "28px 0 14px",
                color: "#161512",
              }}
            >
              Benefits and features
            </h2>
            <Container>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 28,
                }}
              >
                <div style={{ borderRight: "1px solid #e7e4dc", paddingRight: 20 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8, color: "#161512" }}>
                    Simplify DNS management
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.5, color: "#414d5c" }}>
                    Create a single configuration for Route 53 including private
                    hosted zones, Route 53 Resolver DNS Firewall rules, Resolver
                    forwarding rules to share across VPCs and AWS accounts
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8, color: "#161512" }}>
                    Ensure consistency for new and existing configurations
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.5, color: "#414d5c" }}>
                    Route 53 Profiles make sure any changes to the
                    configurations are automatically applied to the shared AWS
                    accounts and VPCs.
                  </div>
                </div>
              </div>
            </Container>
          </div>

          {/* Right overlapping cards: Get started, Pricing, More resources */}
          <div style={{ marginTop: -88 }}>
            <SpaceBetween size="m">
              <Container header={<Header variant="h2">Get started</Header>}>
                <SpaceBetween size="s">
                  <div style={{ fontSize: 13, color: "#414d5c" }}>
                    To get started, choose &apos;Create a profile&apos;.
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        notify({
                          type: "info",
                          header: "Route 53 Profiles (Demo)",
                          content:
                            "Profile creation is simulated in this local Route 53 Console clone.",
                        })
                      }
                      style={{
                        background: "#13100b",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: 4,
                        padding: "7px 14px",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Create a profile
                    </button>
                  </div>
                </SpaceBetween>
              </Container>

              <Container header={<Header variant="h2">Pricing</Header>}>
                <Link
                  external
                  href="#pricing"
                  onFollow={(e) => {
                    e.preventDefault();
                    notify({
                      type: "info",
                      header: "Route 53 Profiles Pricing",
                      content:
                        "$0.75/hour per account for up to 100 Profile-VPC associations in an AWS Region.",
                    });
                  }}
                >
                  Learn more about CLI
                </Link>
              </Container>

              <Container header={<Header variant="h2">More resources</Header>}>
                <SpaceBetween size="xs">
                  <Link
                    external
                    href="#docs"
                    onFollow={(e) => {
                      e.preventDefault();
                      notify({
                        type: "info",
                        header: "Route 53 Profiles Documentation",
                        content:
                          "Bundle Private Hosted Zones, Resolver rules, and DNS Firewall groups into reusable Profiles.",
                      });
                    }}
                  >
                    Documentation
                  </Link>
                  <Link
                    external
                    href="#api"
                    onFollow={(e) => {
                      e.preventDefault();
                      notify({
                        type: "info",
                        header: "Route 53 Profiles API Reference",
                        content:
                          "CreateProfile, AssociateProfile, and ListProfiles REST operations.",
                      });
                    }}
                  >
                    API reference
                  </Link>
                </SpaceBetween>
              </Container>
            </SpaceBetween>
          </div>
        </div>
      </div>
    </ConsoleShell>
  );
}
