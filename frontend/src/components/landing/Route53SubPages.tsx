"use client";

import { useState } from "react";
import {
  FAQ_CATEGORIES,
  FEATURE_SECTIONS,
  PRICING_COMPONENTS,
  RESOURCE_ADDITIONAL,
  RESOURCE_BLOGS,
  RESOURCE_DOCS,
  RESOURCE_VIDEOS,
} from "@/components/landing/subPagesData";

interface SubPageProps {
  onOpenConsole: () => void;
  onSwitchTab: (tab: "overview" | "features" | "pricing" | "resources" | "faqs") => void;
}

function BottomGetStartedStrip({
  onOpenConsole,
  onSwitchTab,
  firstCardLabel,
  firstCardTitle,
  firstCardTab,
}: {
  onOpenConsole: () => void;
  onSwitchTab: SubPageProps["onSwitchTab"];
  firstCardLabel: string;
  firstCardTitle: string;
  firstCardTab: "pricing" | "faqs";
}) {
  return (
    <section className="aws-mkt-section" style={{ paddingTop: 24 }}>
      <div className="aws-mkt-container">
        <h2 className="aws-mkt-section-title">Get started</h2>
        <div className="aws-mkt-subpage-cards-3">
          <button
            type="button"
            className="aws-mkt-subpage-cta-card aws-mkt-subpage-cta-card--blue"
            onClick={() => onSwitchTab(firstCardTab)}
          >
            <span className="aws-mkt-bento-tag">{firstCardLabel}</span>
            <div>
              <div className="aws-mkt-subpage-cta-card__title">
                {firstCardTitle}
              </div>
              <span style={{ fontSize: 15 }}>&rarr;</span>
            </div>
          </button>

          <button
            type="button"
            className="aws-mkt-subpage-cta-card aws-mkt-subpage-cta-card--dark"
            onClick={onOpenConsole}
          >
            <span className="aws-mkt-bento-tag">Getting started</span>
            <div>
              <div className="aws-mkt-subpage-cta-card__title">
                Sign up for a free account
              </div>
              <span style={{ fontSize: 15 }}>&rarr;</span>
            </div>
          </button>

          <button
            type="button"
            className="aws-mkt-subpage-cta-card aws-mkt-subpage-cta-card--crimson"
            onClick={onOpenConsole}
          >
            <span className="aws-mkt-bento-tag">Console</span>
            <div>
              <div className="aws-mkt-subpage-cta-card__title">
                Start building in the console
              </div>
              <span style={{ fontSize: 15 }}>&rarr;</span>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}

export function Route53FeaturesPage({
  onOpenConsole,
  onSwitchTab,
}: SubPageProps) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    "kf-resolver": true,
  });

  const toggleAllInSection = (ids: string[], expand: boolean) => {
    setOpenIds((prev) => {
      const next = { ...prev };
      for (const id of ids) next[id] = expand;
      return next;
    });
  };

  return (
    <>
      <section className="aws-mkt-hero">
        <div className="aws-mkt-container">
          <nav className="aws-mkt-breadcrumbs" aria-label="Breadcrumb">
            <a href="#overview" onClick={(e) => { e.preventDefault(); onSwitchTab("overview"); }}>
              Networking and Content Delivery
            </a>
            <span>&rsaquo;</span>
            <a href="#overview" onClick={(e) => { e.preventDefault(); onSwitchTab("overview"); }}>
              Amazon Route 53
            </a>
            <span>&rsaquo;</span>
            <span>Features</span>
          </nav>

          <div className="aws-mkt-hero__inner" style={{ maxWidth: 740 }}>
            <h1 className="aws-mkt-hero__title">Amazon Route 53 features</h1>
            <p className="aws-mkt-hero__subtitle">
              Explore authoritative DNS, traffic flow policies, health checking,
              private VPC DNS, Resolver, DNS Firewall, Profiles, and Global
              Resolver.
            </p>
            <div className="aws-mkt-anchor-pills">
              {FEATURE_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="aws-mkt-anchor-pill"
                >
                  {sec.title} ({sec.count})
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {FEATURE_SECTIONS.map((section) => {
        const ids = section.items.map((item) => item.id);
        const allOpen = ids.every((id) => openIds[id]);
        return (
          <section key={section.id} id={section.id} className="aws-mkt-section">
            <div className="aws-mkt-container aws-mkt-split">
              <div>
                <h2 className="aws-mkt-section-title">
                  {section.title} ({section.count})
                </h2>
                <button
                  type="button"
                  className="aws-mkt-discover-dark-link"
                  onClick={() => toggleAllInSection(ids, !allOpen)}
                >
                  {allOpen ? "Close all" : "Open all"}
                </button>
              </div>
              <div>
                {section.items.map((item) => {
                  const isOpen = !!openIds[item.id];
                  return (
                    <div key={item.id} className="aws-mkt-accordion-item">
                      <button
                        type="button"
                        className="aws-mkt-accordion-trigger"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenIds((prev) => ({
                            ...prev,
                            [item.id]: !isOpen,
                          }))
                        }
                      >
                        <span>{item.title}</span>
                        <span className="aws-mkt-accordion-icon">
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="aws-mkt-accordion-body">{item.body}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

      <BottomGetStartedStrip
        onOpenConsole={onOpenConsole}
        onSwitchTab={onSwitchTab}
        firstCardLabel="Pricing"
        firstCardTitle="Learn more about Amazon Route 53 pricing"
        firstCardTab="pricing"
      />
    </>
  );
}

export function Route53PricingPage({
  onOpenConsole,
  onSwitchTab,
}: SubPageProps) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    "pc-auth-dns": true,
  });

  const allOpen = PRICING_COMPONENTS.every((c) => openIds[c.id]);

  return (
    <>
      <section className="aws-mkt-hero">
        <div className="aws-mkt-container">
          <nav className="aws-mkt-breadcrumbs" aria-label="Breadcrumb">
            <a href="#overview" onClick={(e) => { e.preventDefault(); onSwitchTab("overview"); }}>
              Networking and Content Delivery
            </a>
            <span>&rsaquo;</span>
            <a href="#overview" onClick={(e) => { e.preventDefault(); onSwitchTab("overview"); }}>
              Amazon Route 53
            </a>
            <span>&rsaquo;</span>
            <span>Pricing</span>
          </nav>

          <div className="aws-mkt-hero__inner" style={{ maxWidth: 740 }}>
            <h1 className="aws-mkt-hero__title">Amazon Route 53 pricing</h1>
            <p className="aws-mkt-hero__subtitle">
              With Amazon Route 53, you don&apos;t have to pay any upfront fees or
              commit to the number of queries the service answers for your
              domain. Like with other AWS services, you pay as you go and only
              for what you use.
            </p>
            <div className="aws-mkt-hero__actions">
              <button
                type="button"
                className="aws-mkt-btn-black"
                onClick={onOpenConsole}
              >
                Get started for free
              </button>
              <button
                type="button"
                className="aws-mkt-btn-outline"
                onClick={() => onSwitchTab("faqs")}
              >
                Request a pricing quote
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="aws-mkt-section" style={{ paddingBottom: 16 }}>
        <div className="aws-mkt-container">
          <div className="aws-mkt-feedback" style={{ marginTop: 0 }}>
            <div>
              <h2
                style={{
                  fontSize: 22,
                  fontWeight: 500,
                  color: "#000000",
                  margin: "0 0 8px",
                }}
              >
                AWS Pricing Calculator
              </h2>
              <div style={{ fontSize: 14, color: "#2f2c25" }}>
                Calculate your Amazon Route 53 and architecture cost in a single
                estimate.
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="aws-mkt-btn-black"
                onClick={onOpenConsole}
              >
                Create your custom estimate now
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="aws-mkt-section">
        <div className="aws-mkt-container aws-mkt-split">
          <div>
            <h2 className="aws-mkt-section-title">
              Pricing components ({PRICING_COMPONENTS.length})
            </h2>
            <button
              type="button"
              className="aws-mkt-discover-dark-link"
              onClick={() => {
                const next: Record<string, boolean> = {};
                for (const c of PRICING_COMPONENTS) next[c.id] = !allOpen;
                setOpenIds(next);
              }}
            >
              {allOpen ? "Close all" : "Open all"}
            </button>
          </div>
          <div>
            {PRICING_COMPONENTS.map((comp) => {
              const isOpen = !!openIds[comp.id];
              return (
                <div key={comp.id} className="aws-mkt-accordion-item">
                  <button
                    type="button"
                    className="aws-mkt-accordion-trigger"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenIds((prev) => ({
                        ...prev,
                        [comp.id]: !isOpen,
                      }))
                    }
                  >
                    <span>{comp.title}</span>
                    <span className="aws-mkt-accordion-icon">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="aws-mkt-accordion-body">
                      <p style={{ margin: "0 0 12px" }}>{comp.summary}</p>
                      <div className="aws-mkt-pricing-table">
                        {comp.rows.map((row) => (
                          <div key={row.label} className="aws-mkt-pricing-row">
                            <div>
                              <strong>{row.label}</strong>
                              <div style={{ fontSize: 12, color: "#5f5b53", marginTop: 2 }}>
                                {row.details}
                              </div>
                            </div>
                            <div className="aws-mkt-pricing-rate">
                              {row.price}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <BottomGetStartedStrip
        onOpenConsole={onOpenConsole}
        onSwitchTab={onSwitchTab}
        firstCardLabel="FAQs"
        firstCardTitle="Read Amazon Route 53 FAQs"
        firstCardTab="faqs"
      />
    </>
  );
}

export function Route53ResourcesPage({
  onOpenConsole,
  onSwitchTab,
}: SubPageProps) {
  const [openDocId, setOpenDocId] = useState<string | null>("doc-devguide");
  const [blogSearch, setBlogSearch] = useState("");
  const [resourceSearch, setResourceSearch] = useState("");

  const filteredBlogs = RESOURCE_BLOGS.filter((b) => {
    const q = blogSearch.trim().toLowerCase();
    return (
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.summary.toLowerCase().includes(q)
    );
  });

  const filteredAdditional = RESOURCE_ADDITIONAL.filter((item) => {
    const q = resourceSearch.trim().toLowerCase();
    return !q || item.toLowerCase().includes(q);
  });

  return (
    <>
      <section className="aws-mkt-hero">
        <div className="aws-mkt-container">
          <nav className="aws-mkt-breadcrumbs" aria-label="Breadcrumb">
            <a href="#overview" onClick={(e) => { e.preventDefault(); onSwitchTab("overview"); }}>
              Networking and Content Delivery
            </a>
            <span>&rsaquo;</span>
            <a href="#overview" onClick={(e) => { e.preventDefault(); onSwitchTab("overview"); }}>
              Amazon Route 53
            </a>
            <span>&rsaquo;</span>
            <span>Resources</span>
          </nav>

          <div className="aws-mkt-hero__inner" style={{ maxWidth: 740 }}>
            <h1 className="aws-mkt-hero__title">Amazon Route 53 resources</h1>
            <p className="aws-mkt-hero__subtitle">
              Watch technical videos, browse developer guides and CLI references,
              and read networking architecture blog posts.
            </p>
          </div>
        </div>
      </section>

      <section className="aws-mkt-section">
        <div className="aws-mkt-container">
          <h2 className="aws-mkt-section-title">Videos</h2>
          <div className="aws-mkt-subpage-cards-2">
            {RESOURCE_VIDEOS.map((vid) => (
              <div key={vid.title} className="aws-mkt-resource-card">
                <span className="aws-mkt-resource-tag">Video &bull; {vid.duration}</span>
                <h3 style={{ fontSize: 18, fontWeight: 600, margin: "8px 0 6px", color: "#13100b" }}>
                  {vid.title}
                </h3>
                <p style={{ fontSize: 14, color: "#4c4942", margin: "0 0 12px" }}>
                  {vid.description}
                </p>
                <button
                  type="button"
                  className="aws-mkt-discover-dark-link"
                  onClick={onOpenConsole}
                >
                  Watch video &rarr;
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="aws-mkt-section">
        <div className="aws-mkt-container aws-mkt-split">
          <h2 className="aws-mkt-section-title">Documentation</h2>
          <div>
            {RESOURCE_DOCS.map((doc) => {
              const isOpen = openDocId === doc.id;
              return (
                <div key={doc.id} className="aws-mkt-accordion-item">
                  <button
                    type="button"
                    className="aws-mkt-accordion-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenDocId(isOpen ? null : doc.id)}
                  >
                    <span>{doc.title}</span>
                    <span className="aws-mkt-accordion-icon">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="aws-mkt-accordion-body">{doc.body}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="aws-mkt-section">
        <div className="aws-mkt-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
            <h2 className="aws-mkt-section-title" style={{ margin: 0 }}>
              Blogs Posts and Articles
            </h2>
            <input
              type="search"
              className="aws-mkt-search-input"
              style={{ maxWidth: 320, height: 38 }}
              placeholder="Search sessions & articles"
              value={blogSearch}
              onChange={(e) => setBlogSearch(e.target.value)}
            />
          </div>
          <div className="aws-mkt-subpage-cards-2">
            {filteredBlogs.map((blog) => (
              <div key={blog.title} className="aws-mkt-resource-card">
                <span className="aws-mkt-resource-tag">{blog.date}</span>
                <h3 style={{ fontSize: 17, fontWeight: 600, margin: "8px 0 6px", color: "#13100b" }}>
                  {blog.title}
                </h3>
                <p style={{ fontSize: 14, color: "#4c4942", margin: 0 }}>
                  {blog.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="aws-mkt-section">
        <div className="aws-mkt-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
            <h2 className="aws-mkt-section-title" style={{ margin: 0 }}>
              Additional resources
            </h2>
            <input
              type="search"
              className="aws-mkt-search-input"
              style={{ maxWidth: 320, height: 38 }}
              placeholder="Filter additional resources"
              value={resourceSearch}
              onChange={(e) => setResourceSearch(e.target.value)}
            />
          </div>
          <div className="aws-mkt-subpage-cards-4">
            {filteredAdditional.map((item) => (
              <button
                key={item}
                type="button"
                className="aws-mkt-resource-card"
                style={{ textAlign: "left", cursor: "pointer" }}
                onClick={item === "FAQs" ? () => onSwitchTab("faqs") : onOpenConsole}
              >
                <div style={{ fontSize: 15, fontWeight: 600, color: "#13100b" }}>
                  {item}
                </div>
                <div style={{ fontSize: 13, color: "#005ad2", marginTop: 8 }}>
                  Explore &rarr;
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <BottomGetStartedStrip
        onOpenConsole={onOpenConsole}
        onSwitchTab={onSwitchTab}
        firstCardLabel="FAQs"
        firstCardTitle="Read Amazon Route 53 FAQs"
        firstCardTab="faqs"
      />
    </>
  );
}

export function Route53FaqsPage({
  onOpenConsole,
  onSwitchTab,
}: SubPageProps) {
  const [openFaq, setOpenFaq] = useState<Record<string, boolean>>({
    "faq-getting-started-0": true,
  });

  return (
    <>
      <section className="aws-mkt-hero">
        <div className="aws-mkt-container">
          <nav className="aws-mkt-breadcrumbs" aria-label="Breadcrumb">
            <a href="#overview" onClick={(e) => { e.preventDefault(); onSwitchTab("overview"); }}>
              Networking and Content Delivery
            </a>
            <span>&rsaquo;</span>
            <a href="#overview" onClick={(e) => { e.preventDefault(); onSwitchTab("overview"); }}>
              Amazon Route 53
            </a>
            <span>&rsaquo;</span>
            <span>FAQs</span>
          </nav>

          <div className="aws-mkt-hero__inner" style={{ maxWidth: 780 }}>
            <h1 className="aws-mkt-hero__title">Amazon Route 53 FAQs</h1>
            <p className="aws-mkt-hero__subtitle">
              Frequently asked questions covering DNS hosting, routing policies,
              Traffic Flow, private VPC DNS, health checks, domain registration,
              Resolver, DNS Firewall, Profiles, and Global Resolver.
            </p>
            <div className="aws-mkt-anchor-pills">
              {FAQ_CATEGORIES.map((cat) => (
                <a
                  key={cat.id}
                  href={`#${cat.id}`}
                  className="aws-mkt-anchor-pill"
                >
                  {cat.title} ({cat.countLabel})
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {FAQ_CATEGORIES.map((cat) => (
        <section key={cat.id} id={cat.id} className="aws-mkt-section">
          <div className="aws-mkt-container aws-mkt-split">
            <h2 className="aws-mkt-section-title">
              {cat.title} ({cat.countLabel})
            </h2>
            <div>
              {cat.items.map((item, idx) => {
                const key = `${cat.id}-${idx}`;
                const isOpen = !!openFaq[key];
                return (
                  <div key={key} className="aws-mkt-accordion-item">
                    <button
                      type="button"
                      className="aws-mkt-accordion-trigger"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenFaq((prev) => ({ ...prev, [key]: !isOpen }))
                      }
                    >
                      <span>{item.q}</span>
                      <span className="aws-mkt-accordion-icon">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="aws-mkt-accordion-body">{item.a}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ))}

      <BottomGetStartedStrip
        onOpenConsole={onOpenConsole}
        onSwitchTab={onSwitchTab}
        firstCardLabel="Pricing"
        firstCardTitle="Learn more about Amazon Route 53 pricing"
        firstCardTab="pricing"
      />
    </>
  );
}
