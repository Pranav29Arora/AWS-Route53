"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ABOUT_AWS_LINKS,
  DISCOVER_TOPICS,
  LANDING_SEARCH_ITEMS,
  LANGUAGE_OPTIONS,
  PRICING_OVERVIEW_LINKS,
  PRODUCT_CATEGORIES,
  RESOURCES_CONNECT_LINKS,
  RESOURCES_LEARN_LINKS,
  SINGLE_PRODUCT_PRICING,
  SOLUTIONS_TABS,
  SUBNAV_FEATURES_LINKS,
  type NavLinkItem,
} from "@/components/landing/landingNavData";
import {
  Route53FaqsPage,
  Route53FeaturesPage,
  Route53PricingPage,
  Route53ResourcesPage,
} from "@/components/landing/Route53SubPages";
import { useAuth } from "@/hooks/useAuth";
import "@/components/landing/landing.css";

interface AccordionItem {
  id: string;
  title: string;
  body: string;
}

const BENEFITS_ITEMS: AccordionItem[] = [
  {
    id: "b1",
    title:
      "Route end users to your site reliably with globally-dispersed Domain Name System (DNS) servers and automatic scaling.",
    body: "Amazon Route 53 ensures reliable and efficient routing of end users to your website by leveraging globally-dispersed Domain Name System (DNS) servers. With automatic scaling, the service dynamically adjusts to varying workloads, optimizing performance and maintaining a seamless user experience.",
  },
  {
    id: "b2",
    title:
      "Set up your DNS routing in minutes with domain name registration and straightforward visual traffic flow tools.",
    body: "Amazon Route 53 streamlines the setup of DNS routing by providing quick and easy domain name registration, complemented by straightforward visual traffic flow tools. This enables users to configure their DNS settings within minutes, simplifying the process of managing and directing web traffic efficiently.",
  },
  {
    id: "b3",
    title:
      "Customize your DNS routing policies to reduce latency, improve application availability, and maintain compliance.",
    body: "Amazon Route 53 allows users to tailor DNS routing policies to specific needs, such as reducing latency, enhancing application availability, and ensuring compliance. This customization empowers users to optimize their DNS configurations for performance, resilience, and adherence to regulatory requirements.",
  },
];

const USE_CASE_ITEMS: AccordionItem[] = [
  {
    id: "u1",
    title: "Manage network traffic globally",
    body: "Create, visualize, and scale complex routing relationships between records and policies with easy-to-use global DNS features.",
  },
  {
    id: "u2",
    title: "Build highly available applications",
    body: "Set routing policies to pre-determine and automate responses in case of failure, like redirecting traffic to alternative Availability Zones or Regions.",
  },
  {
    id: "u3",
    title: "Set up private DNS",
    body: "Assign and access custom domain names in your Amazon Virtual Private Cloud (VPC). Use internal AWS resources and servers without exposing DNS data to the public Internet.",
  },
];

const CUSTOMER_CARDS = [
  {
    id: "capitalone",
    brand: "Capital One",
    title: "Capital One improves cloud resilience with Amazon Route 53",
    cta: "Watch the video",
    videoUrl: "https://www.youtube.com/watch?v=YuHQAcNzAsE",
    className: "aws-mkt-stacked-card--capitalone",
  },
  {
    id: "netflix",
    brand: "NETFLIX",
    title: "Netflix improved application resiliency with Amazon Route 53",
    cta: "Watch the video",
    videoUrl: "https://www.youtube.com/watch?v=WDDkLOT8SCk",
    className: "aws-mkt-stacked-card--netflix",
  },
  {
    id: "mcdonalds",
    brand: "McDonald's",
    title: "McDonald's manages global traffic routing with Amazon Route 53",
    cta: "Watch the video",
    videoUrl: "https://www.youtube.com/watch?v=4FcUtjfkgB8",
    className: "aws-mkt-stacked-card--mcdonalds",
  },
];

const FOOTER_COLUMNS = [
  {
    title: "Learn",
    links: [
      "What Is AWS?",
      "What Is Cloud Computing?",
      "What Is Agentic AI?",
      "Cloud Computing Concepts Hub",
      "AWS Cloud Security",
      "What's New",
      "Blogs",
      "Press Releases",
      "Careers",
    ],
  },
  {
    title: "Resources",
    links: [
      "Getting Started",
      "Training",
      "AWS Trust Center",
      "AWS Solutions Library",
      "Architecture Center",
      "Product and Technical FAQs",
      "Analyst Reports",
      "AWS Partners",
    ],
  },
  {
    title: "Developers",
    links: [
      "Builder Center",
      "SDKs & Tools",
      ".NET on AWS",
      "Python on AWS",
      "Java on AWS",
      "PHP on AWS",
      "JavaScript on AWS",
    ],
  },
  {
    title: "Help",
    links: [
      "Contact Us",
      "File a Support Ticket",
      "AWS re:Post",
      "Knowledge Center",
      "AWS Support Overview",
      "AWS Accessibility",
      "Legal",
      "Event Code of Conduct",
      "Event Terms & Conditions",
    ],
  },
];

export function Route53LandingPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();

  const [activeTab, setActiveTab] = useState<
    "overview" | "features" | "pricing" | "resources" | "faqs"
  >("overview");
  const [headerOverlay, setHeaderOverlay] = useState<
    "search" | "discover" | "products" | "solutions" | "pricing" | "resources" | null
  >(null);
  const [utilityMenu, setUtilityMenu] = useState<
    "language" | "support" | "account" | "profile" | null
  >(null);
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [detectLanguage, setDetectLanguage] = useState(false);
  const [activeProductCat, setActiveProductCat] = useState("featured");
  const [activeSolutionTab, setActiveSolutionTab] = useState("featured");
  const [featuresMenuOpen, setFeaturesMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSubnavOpen, setMobileSubnavOpen] = useState(false);
  const [openBenefit, setOpenBenefit] = useState<string | null>(null);
  const [openUseCase, setOpenUseCase] = useState<string | null>(null);
  const [showMoreHowItWorks, setShowMoreHowItWorks] = useState(false);
  const [feedbackState, setFeedbackState] = useState<
    "idle" | "comment" | "submitted"
  >("idle");
  const [feedbackComment, setFeedbackComment] = useState("");
  const [openFooterCol, setOpenFooterCol] = useState<string | null>(null);
  const [explainerOn, setExplainerOn] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatAnswer, setChatAnswer] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHeaderOverlay(null);
        setUtilityMenu(null);
        setFeaturesMenuOpen(false);
        setMobileMenuOpen(false);
        setMobileSubnavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSignInToConsole = () => {
    window.open(
      isAuthenticated ? "/hosted-zones" : "/login",
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleCreateAccount = () => {
    window.open(
      isAuthenticated ? "/hosted-zones" : "/signup",
      "_blank",
      "noopener,noreferrer"
    );
  };

  const toggleHeaderOverlay = (
    target:
      | "search"
      | "discover"
      | "products"
      | "solutions"
      | "pricing"
      | "resources"
  ) => {
    setUtilityMenu(null);
    setFeaturesMenuOpen(false);
    setHeaderOverlay((prev) => (prev === target ? null : target));
  };

  const toggleUtilityMenu = (
    target: "language" | "support" | "account" | "profile"
  ) => {
    setHeaderOverlay(null);
    setFeaturesMenuOpen(false);
    setUtilityMenu((prev) => (prev === target ? null : target));
  };

  const switchSubpageTab = (
    tab: "overview" | "features" | "pricing" | "resources" | "faqs"
  ) => {
    setActiveTab(tab);
    setHeaderOverlay(null);
    setUtilityMenu(null);
    setFeaturesMenuOpen(false);
    setMobileSubnavOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (
    id: string,
    tab: "overview" | "features" | "pricing" | "resources" | "faqs"
  ) => {
    setActiveTab(tab);
    setHeaderOverlay(null);
    setUtilityMenu(null);
    setFeaturesMenuOpen(false);
    setMobileSubnavOpen(false);
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 30);
  };

  const handleNavItemAction = (item: NavLinkItem) => {
    setHeaderOverlay(null);
    setUtilityMenu(null);
    setFeaturesMenuOpen(false);
    if (item.action === "console") {
      handleSignInToConsole();
      return;
    }
    if (item.targetSection) {
      scrollToSection(item.targetSection, "overview");
      return;
    }
    handleSignInToConsole();
  };

  const currentProductCategory =
    PRODUCT_CATEGORIES.find((cat) => cat.id === activeProductCat) ??
    PRODUCT_CATEGORIES[0];
  const currentSolutionTab =
    SOLUTIONS_TABS.find((tab) => tab.id === activeSolutionTab) ??
    SOLUTIONS_TABS[0];
  const filteredSearchItems = LANDING_SEARCH_ITEMS.filter((item) => {
    const q = searchText.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      (item.description ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div id="top" className="aws-mkt-page">
      {/* Global Nav (125px desktop) */}
      <nav className="aws-mkt-global-nav" aria-label="Global navigation">
        {/* Top Utility Bar (#13100b, 32px) */}
        <div className="aws-mkt-utility-bar">
          <div className="aws-mkt-utility-wrap">
            <button
              type="button"
              className={`aws-mkt-utility-item ${
                utilityMenu === "language" ? "aws-mkt-utility-item--open" : ""
              }`}
              aria-expanded={utilityMenu === "language"}
              onClick={() => toggleUtilityMenu("language")}
            >
              &#127760; {selectedLanguage} {utilityMenu === "language" ? "▴" : "▾"}
            </button>
            {utilityMenu === "language" && (
              <div className="aws-mkt-lang-dropdown" role="dialog" aria-label="Language selector">
                <div className="aws-mkt-lang-grid">
                  {LANGUAGE_OPTIONS.map((lang) => {
                    const active = selectedLanguage === lang.label;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        className={`aws-mkt-lang-option ${
                          active ? "aws-mkt-lang-option--active" : ""
                        }`}
                        onClick={() => {
                          setSelectedLanguage(lang.label);
                          setUtilityMenu(null);
                        }}
                      >
                        <span>{lang.label}</span>
                        {active && <span>&#10003;</span>}
                      </button>
                    );
                  })}
                </div>
                <label className="aws-mkt-lang-detect">
                  <input
                    type="checkbox"
                    checked={detectLanguage}
                    onChange={(e) => setDetectLanguage(e.target.checked)}
                    style={{ marginTop: 2 }}
                  />
                  <span>
                    <strong style={{ display: "block", fontSize: 13 }}>
                      Detect language
                    </strong>
                    <span style={{ fontSize: 12, color: "#5f5b53" }}>
                      Automatically translated to {selectedLanguage}
                    </span>
                  </span>
                </label>
              </div>
            )}
          </div>
          <button
            type="button"
            className="aws-mkt-utility-item"
            onClick={() => {
              setUtilityMenu(null);
              router.push("/coming-soon?page=contact-us");
            }}
          >
            Contact us
          </button>
          <button
            type="button"
            className="aws-mkt-utility-item"
            onClick={() => {
              setUtilityMenu(null);
              router.push("/coming-soon?page=aws-marketplace");
            }}
          >
            AWS Marketplace
          </button>
          <div className="aws-mkt-utility-wrap">
            <button
              type="button"
              className={`aws-mkt-utility-item ${
                utilityMenu === "support" ? "aws-mkt-utility-item--open" : ""
              }`}
              aria-expanded={utilityMenu === "support"}
              onClick={() => toggleUtilityMenu("support")}
            >
              Support {utilityMenu === "support" ? "⌃" : "⌄"}
            </button>
            {utilityMenu === "support" && (
              <div
                className="aws-mkt-utility-dropdown aws-mkt-utility-dropdown--plain"
                role="menu"
                aria-label="Support menu"
              >
                {[
                  { label: "Support Center", page: "support-center" },
                  { label: "Documentation", page: "documentation" },
                  { label: "Knowledge Center", page: "knowledge-center" },
                  { label: "AWS Support Overview", page: "support-overview" },
                  { label: "AWS re:Post", page: "repost" },
                ].map((item) => (
                  <button
                    key={item.page}
                    type="button"
                    className="aws-mkt-utility-dropdown__item"
                    onClick={() => {
                      setUtilityMenu(null);
                      router.push(`/coming-soon?page=${item.page}`);
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="aws-mkt-utility-wrap">
            <button
              type="button"
              className={`aws-mkt-utility-item ${
                utilityMenu === "account" ? "aws-mkt-utility-item--open" : ""
              }`}
              aria-expanded={utilityMenu === "account"}
              onClick={() => toggleUtilityMenu("account")}
            >
              {isAuthenticated && user ? user.username : "My account"}{" "}
              {utilityMenu === "account" ? "⌃" : "⌄"}
            </button>
            {utilityMenu === "account" && (
              <div
                className="aws-mkt-utility-dropdown aws-mkt-utility-dropdown--plain"
                role="menu"
                aria-label="My account menu"
              >
                <button
                  type="button"
                  className="aws-mkt-utility-dropdown__item"
                  onClick={() => {
                    setUtilityMenu(null);
                    handleSignInToConsole();
                  }}
                >
                  AWS Management Console
                </button>
                {[
                  { label: "Account Settings", page: "account-settings" },
                  { label: "Billing & Cost Management", page: "billing" },
                  { label: "Security Credentials", page: "security-credentials" },
                  {
                    label: "AWS Personal Health Dashboard",
                    page: "health-dashboard",
                  },
                ].map((item) => (
                  <button
                    key={item.page}
                    type="button"
                    className="aws-mkt-utility-dropdown__item"
                    onClick={() => {
                      setUtilityMenu(null);
                      router.push(`/coming-soon?page=${item.page}`);
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="aws-mkt-utility-wrap">
            <button
              type="button"
              className={`aws-mkt-profile-circle ${
                utilityMenu === "profile" ? "aws-mkt-profile-circle--open" : ""
              }`}
              aria-label="AWS Profile"
              aria-expanded={utilityMenu === "profile"}
              onClick={() => toggleUtilityMenu("profile")}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="5.5" r="2.75" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M3 14c.8-2.4 2.7-3.5 5-3.5s4.2 1.1 5 3.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            {utilityMenu === "profile" && (
              <div
                className="aws-mkt-profile-popover"
                role="dialog"
                aria-label="AWS Profile"
              >
                <h3 className="aws-mkt-profile-popover__title">AWS Profile</h3>
                <p className="aws-mkt-profile-popover__body">
                  Your profile helps improve your interactions with select AWS
                  experiences.
                </p>
                <button
                  type="button"
                  className="aws-mkt-profile-popover__btn"
                  onClick={() => {
                    setUtilityMenu(null);
                    handleSignInToConsole();
                  }}
                >
                  {isAuthenticated && user
                    ? `Signed in as ${user.username}`
                    : "Create profile or sign in"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Main Nav Row (93px) */}
        <div className="aws-mkt-main-nav">
          <div className="aws-mkt-main-nav__left">
            <a
              href="#top"
              aria-label="Amazon Web Services homepage"
              style={{ display: "inline-flex", alignItems: "center" }}
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <svg width="54" height="33" viewBox="0 0 64 38" fill="none">
                <text
                  x="2"
                  y="21"
                  fill="#13100b"
                  fontSize="23"
                  fontWeight="800"
                  fontFamily="sans-serif"
                >
                  aws
                </text>
                <path
                  d="M5 27.5C17 35.5 42 35.5 55 26.5"
                  stroke="#FF9900"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M50 24L57 25.5L53 31"
                  stroke="#FF9900"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <span className="aws-mkt-logo-divider" />
            <button
              type="button"
              className="aws-mkt-reinvent-link"
              onClick={() => scrollToSection("get-started", "faqs")}
            >
              re:Invent
            </button>
            <button
              type="button"
              className={`aws-mkt-nav-link ${
                headerOverlay === "discover" ? "aws-mkt-nav-link--active" : ""
              }`}
              onClick={() => toggleHeaderOverlay("discover")}
            >
              Discover AWS {headerOverlay === "discover" ? "▴" : "▾"}
            </button>
            <button
              type="button"
              className={`aws-mkt-nav-link ${
                headerOverlay === "products" ? "aws-mkt-nav-link--active" : ""
              }`}
              onClick={() => toggleHeaderOverlay("products")}
            >
              Products {headerOverlay === "products" ? "▴" : "▾"}
            </button>
            <button
              type="button"
              className={`aws-mkt-nav-link ${
                headerOverlay === "solutions" ? "aws-mkt-nav-link--active" : ""
              }`}
              aria-expanded={headerOverlay === "solutions"}
              onClick={() => toggleHeaderOverlay("solutions")}
            >
              Solutions {headerOverlay === "solutions" ? "▴" : "▾"}
            </button>
            <button
              type="button"
              className={`aws-mkt-nav-link ${
                headerOverlay === "pricing" ? "aws-mkt-nav-link--active" : ""
              }`}
              aria-expanded={headerOverlay === "pricing"}
              onClick={() => toggleHeaderOverlay("pricing")}
            >
              Pricing {headerOverlay === "pricing" ? "▴" : "▾"}
            </button>
            <button
              type="button"
              className={`aws-mkt-nav-link ${
                headerOverlay === "resources" ? "aws-mkt-nav-link--active" : ""
              }`}
              aria-expanded={headerOverlay === "resources"}
              onClick={() => toggleHeaderOverlay("resources")}
            >
              Resources {headerOverlay === "resources" ? "▴" : "▾"}
            </button>
          </div>

          <div className="aws-mkt-main-nav__right">
            <button
              type="button"
              className={`aws-mkt-nav-link ${
                headerOverlay === "search" ? "aws-mkt-nav-link--active" : ""
              }`}
              aria-expanded={headerOverlay === "search"}
              onClick={() => toggleHeaderOverlay("search")}
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <circle
                  cx="7"
                  cy="7"
                  r="4.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M10.5 10.5L14 14"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <span>Search</span>
            </button>
            <button
              type="button"
              className="aws-mkt-signin-link"
              onClick={handleSignInToConsole}
            >
              {isAuthenticated ? "Open console" : "Sign in to console"}
            </button>
            <button
              type="button"
              className="aws-mkt-btn-black"
              onClick={handleCreateAccount}
            >
              {isAuthenticated ? "Hosted zones" : "Create account"}
            </button>
          </div>
        </div>

        {/* Mobile Header (<= 820px: Hamburger, centered AWS logo, Search, Profile) */}
        <div className="aws-mkt-mobile-bar">
          <button
            type="button"
            className="aws-mkt-mobile-icon-btn"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M3 5h14M3 10h14M3 15h14"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <svg width="40" height="24" viewBox="0 0 64 38" fill="none" aria-label="AWS">
            <text
              x="2"
              y="21"
              fill="#13100b"
              fontSize="22"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              aws
            </text>
            <path
              d="M6 27C18 35 42 35 55 26"
              stroke="#FF9900"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>

          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <button
              type="button"
              className="aws-mkt-mobile-icon-btn"
              aria-label="Toggle search"
              onClick={() =>
                setHeaderOverlay((prev) => (prev === "search" ? null : "search"))
              }
            >
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.6" />
                <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              className="aws-mkt-mobile-icon-btn"
              aria-label="Sign in to console"
              onClick={handleSignInToConsole}
            >
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="5.5" r="2.75" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M3 14c.8-2.4 2.7-3.5 5-3.5s4.2 1.1 5 3.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              background: "#ffffff",
              padding: "12px 16px 18px",
              borderBottom: "1px solid #d7d3ca",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <button
              type="button"
              className="aws-mkt-btn-black"
              onClick={handleSignInToConsole}
            >
              {isAuthenticated ? "Open console" : "Sign in to console"}
            </button>
            <button
              type="button"
              className="aws-mkt-nav-link"
              onClick={() => scrollToSection("benefits", "features")}
            >
              Benefits of Route 53
            </button>
            <button
              type="button"
              className="aws-mkt-nav-link"
              onClick={() => scrollToSection("use-cases", "resources")}
            >
              Use cases
            </button>
          </div>
        )}

        {/* Search / Mega-menu Overlays */}
        {headerOverlay && (
          <div
            className="aws-mkt-overlay-backdrop"
            aria-hidden="true"
            onClick={() => setHeaderOverlay(null)}
          />
        )}
        {headerOverlay === "search" && (
          <div className="aws-mkt-overlay-panel">
            <div className="aws-mkt-search-bar">
              <input
                type="search"
                className="aws-mkt-search-input"
                placeholder="I'm looking for..."
                value={searchText}
                autoFocus
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchText.trim()) {
                    setHeaderOverlay(null);
                    handleSignInToConsole();
                  }
                }}
              />
              <button
                type="button"
                className="aws-mkt-btn-black"
                onClick={() => {
                  setHeaderOverlay(null);
                  handleSignInToConsole();
                }}
              >
                Filter: Route 53
              </button>
              <button
                type="button"
                className="aws-mkt-btn-outline"
                aria-label="Close search"
                onClick={() => setHeaderOverlay(null)}
              >
                &times;
              </button>
            </div>
            <div className="aws-mkt-search-results">
              {filteredSearchItems.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  className="aws-mkt-megamenu-card"
                  onClick={() => handleNavItemAction(item)}
                >
                  <span className="aws-mkt-megamenu-card__title">
                    {item.title}
                  </span>
                  {item.description && (
                    <span className="aws-mkt-megamenu-card__desc">
                      {item.description}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {headerOverlay === "discover" && (
          <div className="aws-mkt-overlay-panel aws-mkt-overlay-panel--discover">
            <div className="aws-mkt-discover-grid">
              <div className="aws-mkt-discover-left">
                <h3 className="aws-mkt-discover-heading">Explore topics</h3>
                <div className="aws-mkt-discover-photo-grid">
                  {[
                    {
                      tag: DISCOVER_TOPICS[0].title,
                      title: DISCOVER_TOPICS[0].description,
                      image: "/images/discover-reinvent-2026.jpg",
                      item: DISCOVER_TOPICS[0],
                    },
                    {
                      tag: DISCOVER_TOPICS[1].title,
                      title: DISCOVER_TOPICS[1].description,
                      image: "/images/discover-amazon-ergo.jpg",
                      item: DISCOVER_TOPICS[1],
                    },
                    {
                      tag: DISCOVER_TOPICS[2].title,
                      title: DISCOVER_TOPICS[2].description,
                      image: "/images/discover-best-reinvent.jpg",
                      item: DISCOVER_TOPICS[2],
                    },
                  ].map((card) => (
                    <button
                      key={card.tag}
                      type="button"
                      className="aws-mkt-discover-photo-card"
                      style={{ backgroundImage: `url(${card.image})` }}
                      onClick={() => handleNavItemAction(card.item)}
                    >
                      <span className="aws-mkt-discover-pill">{card.tag}</span>
                      <span className="aws-mkt-discover-photo-title">
                        {card.title}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="aws-mkt-discover-text-grid">
                  {DISCOVER_TOPICS.slice(3, 6).map((topic) => (
                    <button
                      key={topic.title}
                      type="button"
                      className="aws-mkt-discover-text-card"
                      onClick={() => handleNavItemAction(topic)}
                    >
                      <span className="aws-mkt-discover-text-tag">
                        {topic.title}
                      </span>
                      <span className="aws-mkt-discover-text-title">
                        {topic.description}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="aws-mkt-discover-bottom-links">
                  <button
                    type="button"
                    className="aws-mkt-discover-dark-link"
                    onClick={() => scrollToSection("customers", "overview")}
                  >
                    News &amp; announcements
                  </button>
                  <button
                    type="button"
                    className="aws-mkt-discover-dark-link"
                    onClick={() => scrollToSection("get-started", "faqs")}
                  >
                    AWS blog
                  </button>
                </div>
              </div>

              <div className="aws-mkt-discover-right">
                <button
                  type="button"
                  className="aws-mkt-discover-close"
                  aria-label="Close menu"
                  onClick={() => setHeaderOverlay(null)}
                >
                  &times;
                </button>
                <h3 className="aws-mkt-discover-heading">About AWS</h3>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/discover-about-aws.jpg"
                  alt="About AWS concentric spectrum"
                  className="aws-mkt-discover-about-img"
                />
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.55,
                    color: "#2f2c25",
                    margin: "18px 0 20px",
                  }}
                >
                  AWS is the world&apos;s most comprehensive cloud, enabling
                  organizations to accelerate innovation, reduce costs, and scale
                  more efficiently
                </p>
                <div className="aws-mkt-discover-about-links">
                  {ABOUT_AWS_LINKS.map((label) => (
                    <button
                      key={label}
                      type="button"
                      className="aws-mkt-discover-dark-link"
                      onClick={() => scrollToSection("benefits", "overview")}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {headerOverlay === "products" && (
          <div className="aws-mkt-overlay-panel aws-mkt-overlay-panel--discover">
            <div className="aws-mkt-products-grid">
              <div className="aws-mkt-products-sidebar">
                {PRODUCT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`aws-mkt-megamenu-cat ${
                      activeProductCat === cat.id
                        ? "aws-mkt-megamenu-cat--active"
                        : ""
                    }`}
                    onClick={() => setActiveProductCat(cat.id)}
                  >
                    <span>{cat.label}</span>
                    {activeProductCat === cat.id && <span>&rsaquo;</span>}
                  </button>
                ))}
              </div>

              <div className="aws-mkt-products-mid">
                <h3 className="aws-mkt-discover-heading" style={{ marginBottom: 8 }}>
                  Transformation Hubs
                </h3>
                <p style={{ fontSize: 13, color: "#4c4942", margin: "0 0 20px", lineHeight: 1.5 }}>
                  Migrate to modernize &rarr; Modernize to unlock data &rarr;
                  unlock data to run AI
                </p>
                <div className="aws-mkt-plain-grid">
                  {[
                    {
                      title: "Migrate & Modernize",
                      desc: "Clear technical debt, modernize infrastructure, and move faster with AWS.",
                      section: "use-cases",
                    },
                    {
                      title: "Data & Analytics",
                      desc: "Future proof your data foundation for agentic AI",
                      section: "how-it-works",
                    },
                    {
                      title: "Artificial Intelligence",
                      desc: "Get production-ready AI that automates, builds, creates, decides, and scales.",
                      section: "benefits",
                    },
                  ].map((hub) => (
                    <button
                      key={hub.title}
                      type="button"
                      className="aws-mkt-plain-item"
                      onClick={() => scrollToSection(hub.section, "overview")}
                    >
                      <span className="aws-mkt-plain-item__title">
                        {hub.title}
                      </span>
                      <span className="aws-mkt-plain-item__desc">
                        {hub.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="aws-mkt-products-right">
                <button
                  type="button"
                  className="aws-mkt-discover-close"
                  aria-label="Close menu"
                  onClick={() => setHeaderOverlay(null)}
                >
                  &times;
                </button>
                <h3 className="aws-mkt-discover-heading" style={{ marginBottom: 8 }}>
                  {currentProductCategory.label}
                </h3>
                <p style={{ fontSize: 13, color: "#4c4942", margin: "0 0 10px" }}>
                  Get started with one of these featured services or browse all
                </p>
                <button
                  type="button"
                  className="aws-mkt-discover-dark-link"
                  style={{ marginBottom: 8 }}
                  onClick={() => {
                    setHeaderOverlay(null);
                    handleSignInToConsole();
                  }}
                >
                  Browse all products
                </button>
                <div className="aws-mkt-plain-grid">
                  {currentProductCategory.items.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      className="aws-mkt-plain-item"
                      onClick={() => handleNavItemAction(item)}
                    >
                      <span className="aws-mkt-plain-item__title">
                        {item.title}
                      </span>
                      <span className="aws-mkt-plain-item__desc">
                        {item.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {headerOverlay === "solutions" && (
          <div className="aws-mkt-overlay-panel aws-mkt-overlay-panel--discover">
            <div className="aws-mkt-solutions-grid">
              <div className="aws-mkt-products-sidebar">
                {SOLUTIONS_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`aws-mkt-megamenu-cat ${
                      activeSolutionTab === tab.id
                        ? "aws-mkt-megamenu-cat--active"
                        : ""
                    }`}
                    onClick={() => setActiveSolutionTab(tab.id)}
                  >
                    <span>{tab.label}</span>
                    {activeSolutionTab === tab.id && <span>&rsaquo;</span>}
                  </button>
                ))}
              </div>

              <div className="aws-mkt-solutions-right">
                <button
                  type="button"
                  className="aws-mkt-discover-close"
                  aria-label="Close menu"
                  onClick={() => setHeaderOverlay(null)}
                >
                  &times;
                </button>
                <h3 className="aws-mkt-discover-heading" style={{ marginBottom: 8 }}>
                  {currentSolutionTab.heading}
                </h3>
                <p style={{ fontSize: 13, color: "#4c4942", margin: 0, maxWidth: 600, lineHeight: 1.5 }}>
                  From startups to enterprises, find AWS solutions scaled to
                  your needs. Access tailored resources, pricing models, and
                  support levels.
                </p>

                <div className="aws-mkt-solutions-3col">
                  {currentSolutionTab.items.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      className="aws-mkt-plain-item"
                      onClick={() => handleNavItemAction(item)}
                    >
                      <span className="aws-mkt-plain-item__title">
                        {item.title}
                      </span>
                      <span className="aws-mkt-plain-item__desc">
                        {item.description}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="aws-mkt-promo-row">
                  <button
                    type="button"
                    className="aws-mkt-promo-card"
                    onClick={() => switchSubpageTab("features")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/solutions-whats-new.svg"
                      alt="What's new"
                    />
                    <div>
                      <div className="aws-mkt-plain-item__title" style={{ marginBottom: 4 }}>
                        What&apos;s new
                      </div>
                      <div className="aws-mkt-plain-item__desc">
                        Explore new capabilities and the latest technologies
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="aws-mkt-promo-card"
                    onClick={() => scrollToSection("customers", "overview")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/solutions-customer-stories.svg"
                      alt="Customer success stories"
                    />
                    <div>
                      <div className="aws-mkt-plain-item__title" style={{ marginBottom: 4 }}>
                        Customer success stories
                      </div>
                      <div className="aws-mkt-plain-item__desc">
                        Learn how customers around the world accelerate their
                        cloud
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {headerOverlay === "pricing" && (
          <div className="aws-mkt-overlay-panel aws-mkt-overlay-panel--discover">
            <div className="aws-mkt-discover-grid">
              <div className="aws-mkt-discover-left">
                <h3 className="aws-mkt-discover-heading">
                  Pricing overview &amp; tools
                </h3>
                <div className="aws-mkt-plain-grid">
                  {PRICING_OVERVIEW_LINKS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      className="aws-mkt-plain-item"
                      onClick={() => switchSubpageTab("pricing")}
                    >
                      <span className="aws-mkt-plain-item__title">
                        {item.title}
                      </span>
                      <span className="aws-mkt-plain-item__desc">
                        {item.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="aws-mkt-discover-right">
                <button
                  type="button"
                  className="aws-mkt-discover-close"
                  aria-label="Close menu"
                  onClick={() => setHeaderOverlay(null)}
                >
                  &times;
                </button>
                <h3 className="aws-mkt-discover-heading">
                  Single-product pricing
                </h3>
                <div className="aws-mkt-discover-about-links">
                  {SINGLE_PRODUCT_PRICING.map((prod) => (
                    <button
                      key={prod}
                      type="button"
                      className="aws-mkt-discover-dark-link"
                      onClick={() => switchSubpageTab("pricing")}
                    >
                      {prod}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="aws-mkt-discover-dark-link"
                    style={{ marginTop: 8, fontWeight: 600 }}
                    onClick={() => switchSubpageTab("pricing")}
                  >
                    Browse all product pricing
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {headerOverlay === "resources" && (
          <div className="aws-mkt-overlay-panel aws-mkt-overlay-panel--discover">
            <div className="aws-mkt-discover-grid">
              <div className="aws-mkt-discover-left">
                <h3 className="aws-mkt-discover-heading">Learn</h3>
                <div className="aws-mkt-plain-grid">
                  {RESOURCES_LEARN_LINKS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      className="aws-mkt-plain-item"
                      onClick={() => switchSubpageTab("resources")}
                    >
                      <span className="aws-mkt-plain-item__title">
                        {item.title}
                      </span>
                      <span className="aws-mkt-plain-item__desc">
                        {item.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="aws-mkt-discover-right">
                <button
                  type="button"
                  className="aws-mkt-discover-close"
                  aria-label="Close menu"
                  onClick={() => setHeaderOverlay(null)}
                >
                  &times;
                </button>
                <h3 className="aws-mkt-discover-heading">
                  Connect &amp; Support
                </h3>
                <div className="aws-mkt-discover-about-links">
                  {RESOURCES_CONNECT_LINKS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      className="aws-mkt-discover-dark-link"
                      onClick={() => switchSubpageTab("resources")}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Sticky Sub-navigation Card */}
      <div className="aws-mkt-subnav-wrap">
        <nav className="aws-mkt-subnav" aria-label="Amazon Route 53 sections">
          <span className="aws-mkt-subnav__title">Amazon Route 53</span>
          <div className="aws-mkt-subnav__tabs">
            <button
              type="button"
              className={`aws-mkt-subnav__tab ${
                activeTab === "overview" ? "aws-mkt-subnav__tab--active" : ""
              }`}
              onClick={() => switchSubpageTab("overview")}
            >
              Overview
            </button>

            <div className="aws-mkt-subnav__dropdown-wrap">
              <button
                type="button"
                className={`aws-mkt-subnav__tab ${
                  activeTab === "features" ? "aws-mkt-subnav__tab--active" : ""
                }`}
                aria-expanded={featuresMenuOpen}
                onClick={() => setFeaturesMenuOpen((prev) => !prev)}
              >
                Features {featuresMenuOpen ? "▴" : "▾"}
              </button>
              {featuresMenuOpen && (
                <div className="aws-mkt-subnav__dropdown" role="menu" aria-label="Features submenu">
                  {SUBNAV_FEATURES_LINKS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      className="aws-mkt-subnav__dropdown-item"
                      onClick={() => switchSubpageTab("features")}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {(
              [
                { id: "pricing", label: "Pricing" },
                { id: "resources", label: "Resources" },
                { id: "faqs", label: "FAQs" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`aws-mkt-subnav__tab ${
                  activeTab === tab.id ? "aws-mkt-subnav__tab--active" : ""
                }`}
                onClick={() => switchSubpageTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Mobile Subnav (<= 820px: "Amazon Route 53 v" expandable card) */}
        <div className="aws-mkt-subnav-mobile">
          <button
            type="button"
            className="aws-mkt-subnav-mobile__trigger"
            aria-expanded={mobileSubnavOpen}
            onClick={() => setMobileSubnavOpen((prev) => !prev)}
          >
            <span>Amazon Route 53</span>
            <span>{mobileSubnavOpen ? "▴" : "▾"}</span>
          </button>
          {mobileSubnavOpen && (
            <div className="aws-mkt-subnav-mobile__menu">
              <button
                type="button"
                onClick={() => scrollToSection("overview", "overview")}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("benefits", "features")}
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("how-it-works", "pricing")}
              >
                Pricing
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("use-cases", "resources")}
              >
                Resources
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("get-started", "faqs")}
              >
                FAQs
              </button>
            </div>
          )}
        </div>
      </div>

      {activeTab === "features" && (
        <Route53FeaturesPage
          onOpenConsole={handleSignInToConsole}
          onSwitchTab={switchSubpageTab}
        />
      )}
      {activeTab === "pricing" && (
        <Route53PricingPage
          onOpenConsole={handleSignInToConsole}
          onSwitchTab={switchSubpageTab}
        />
      )}
      {activeTab === "resources" && (
        <Route53ResourcesPage
          onOpenConsole={handleSignInToConsole}
          onSwitchTab={switchSubpageTab}
        />
      )}
      {activeTab === "faqs" && (
        <Route53FaqsPage
          onOpenConsole={handleSignInToConsole}
          onSwitchTab={switchSubpageTab}
        />
      )}

      {activeTab === "overview" && (
        <>
      {/* Hero Section */}
      <section id="overview" className="aws-mkt-hero">
        <div className="aws-mkt-container">
          <nav className="aws-mkt-breadcrumbs" aria-label="Breadcrumb">
            <span className="aws-mkt-hide-mobile">
              <a href="#overview">Products</a>
            </span>
            <span className="aws-mkt-hide-mobile">&rsaquo;</span>
            <a href="#overview">Networking and Content Delivery</a>
            <span>&rsaquo;</span>
            <span>Amazon Route 53</span>
          </nav>

          <div className="aws-mkt-hero__inner">
            <h1 className="aws-mkt-hero__title">
              Amazon Route 53 - DNS service
            </h1>
            <p className="aws-mkt-hero__subtitle">
              A reliable and cost-effective way to route end users to Internet
              applications
            </p>
            <div className="aws-mkt-hero__actions">
              <button
                type="button"
                className="aws-mkt-btn-black"
                onClick={handleSignInToConsole}
              >
                Get started with Route 53
              </button>
              <button
                type="button"
                className="aws-mkt-btn-outline"
                onClick={() => scrollToSection("get-started", "faqs")}
              >
                Connect with an expert
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits of Route 53 */}
      <section id="benefits" className="aws-mkt-section">
        <div className="aws-mkt-container aws-mkt-split">
          <h2 className="aws-mkt-section-title">Benefits of Route 53</h2>
          <div>
            {BENEFITS_ITEMS.map((item) => {
              const isOpen = openBenefit === item.id;
              return (
                <div key={item.id} className="aws-mkt-accordion-item">
                  <button
                    type="button"
                    className="aws-mkt-accordion-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenBenefit(isOpen ? null : item.id)}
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

      {/* How it works */}
      <section id="how-it-works" className="aws-mkt-section">
        <div className="aws-mkt-container aws-mkt-split">
          <h2 className="aws-mkt-section-title">How it works</h2>
          <div>
            <div
              className={`aws-mkt-prose ${
                !showMoreHowItWorks ? "aws-mkt-prose--clamped" : ""
              }`}
            >
              <p>
                Amazon Route 53 provides highly available and scalable{" "}
                <a href="#use-cases">Domain Name System (DNS)</a>,{" "}
                <a href="#use-cases">domain name registration</a>, and{" "}
                <a href="#use-cases">health-checking</a> cloud services. It is
                designed to give developers and businesses an extremely
                reliable and cost-effective way to route end users to internet
                applications by translating names like example.com into the
                numeric IP addresses, such as 192.0.2.1, that computers use to
                connect to each other. You can combine your Route 53 DNS with
                health-checking services to route traffic to healthy endpoints
                or to independently monitor and alarm on endpoints. You can also
                use the <a href="#use-cases">Traffic Flow</a> visual policy
                builder to simplify the implementation of your routing policies,
                and you can purchase and manage domain names such as example.com
                and automatically configure DNS settings for your domains.
              </p>
              <p>
                In addition, <a href="#use-cases">Route 53 Resolver</a> provides
                a regional DNS service that performs recursive DNS lookups for
                names hosted in Amazon Elastic Compute Cloud (EC2), as well as
                public names on the internet. Lastly, the{" "}
                <a href="#use-cases">Route 53 Resolver DNS Firewall</a> allows
                you to block queries made for known or suspected malicious
                domains, and to allow queries for trusted domains when using the
                Route 53 Resolver for recursive DNS resolution.
              </p>
            </div>
            <button
              type="button"
              className="aws-mkt-show-more-btn"
              onClick={() => setShowMoreHowItWorks((prev) => !prev)}
            >
              {showMoreHowItWorks ? "Show less" : "Show more"}
            </button>
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section id="use-cases" className="aws-mkt-section">
        <div className="aws-mkt-container aws-mkt-split">
          <h2 className="aws-mkt-section-title">Use cases</h2>
          <div>
            {USE_CASE_ITEMS.map((item) => {
              const isOpen = openUseCase === item.id;
              return (
                <div key={item.id} className="aws-mkt-accordion-item">
                  <button
                    type="button"
                    className="aws-mkt-accordion-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenUseCase(isOpen ? null : item.id)}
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

      {/* Customers Stacked Cards */}
      <section id="customers" className="aws-mkt-section">
        <div className="aws-mkt-container">
          <h2 className="aws-mkt-section-title">Customers</h2>
          <div className="aws-mkt-stacked-deck">
            {CUSTOMER_CARDS.map((card, index) => (
              <div
                key={card.id}
                className={`aws-mkt-stacked-outer aws-mkt-stacked-outer--${index}`}
              >
                <div className="aws-mkt-stacked-inner">
                  {index > 0 && (
                    <div className={`aws-mkt-stacked-spacer--${index}`} />
                  )}
                  <div className="aws-mkt-stacked-shadow">
                    <article
                      className={`aws-mkt-stacked-card ${card.className}`}
                    >
                      <div className="aws-mkt-stacked-card__brand">
                        {card.id === "capitalone" && (
                          <svg width="179" height="64" viewBox="0 0 180 58" fill="none" aria-label="Capital One">
                            <path
                              d="M36 18C68 3 114 4 148 16C116 14 78 18 42 36L36 18Z"
                              fill="#D03027"
                            />
                            <text
                              x="2"
                              y="42"
                              fill="#004977"
                              fontSize="26"
                              fontWeight="800"
                              fontStyle="italic"
                              fontFamily="Georgia, serif"
                            >
                              Capital
                            </text>
                            <text
                              x="94"
                              y="42"
                              fill="#004977"
                              fontSize="26"
                              fontWeight="400"
                              fontStyle="italic"
                              fontFamily="Georgia, serif"
                            >
                              One
                            </text>
                          </svg>
                        )}
                        {card.id === "netflix" && (
                          <span
                            style={{
                              color: "#E50914",
                              fontSize: 34,
                              fontWeight: 900,
                              letterSpacing: "0.06em",
                              fontFamily: "Impact, Arial Black, sans-serif",
                            }}
                          >
                            NETFLIX
                          </span>
                        )}
                        {card.id === "mcdonalds" && (
                          <svg width="56" height="50" viewBox="0 0 64 56" fill="none" aria-label="McDonald's">
                            <path
                              d="M10 50C10 22 18 6 24 6C29 6 32 18 32 32C32 18 35 6 40 6C46 6 54 22 54 50H46C46 28 42 14 39 14C36 14 35 28 35 42H29C29 28 28 14 25 14C22 14 18 28 18 50H10Z"
                              fill="#FFC72C"
                            />
                          </svg>
                        )}
                      </div>
                      <h3 className="aws-mkt-stacked-card__title">
                        {card.title}
                      </h3>
                      <a
                        href={card.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aws-mkt-stacked-card__link"
                        style={{ textDecoration: "none" }}
                      >
                        <span>{card.cta}</span>
                        <span>&rarr;</span>
                      </a>
                    </article>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Get started Asymmetric Bento Grid */}
      <section id="get-started" className="aws-mkt-section">
        <div className="aws-mkt-container">
          <h2 className="aws-mkt-section-title">Get started</h2>

          <div className="aws-mkt-bento">
            <button
              type="button"
              className="aws-mkt-bento-card aws-mkt-bento-card--blue"
              onClick={handleSignInToConsole}
            >
              <span className="aws-mkt-bento-tag">Features page</span>
              <div>
                <h3 className="aws-mkt-bento-title">
                  Read more about Amazon Route 53
                </h3>
                <span style={{ fontSize: 16, fontWeight: 500 }}>
                  &rarr;
                </span>
              </div>
            </button>

            <div className="aws-mkt-bento-stack">
              <button
                type="button"
                className="aws-mkt-bento-card aws-mkt-bento-card--dark"
                onClick={handleSignInToConsole}
              >
                <span className="aws-mkt-bento-tag">Getting started</span>
                <div>
                  <h3 className="aws-mkt-bento-title">
                    Secure your Amazon VPC DNS resolution with Amazon Route 53
                    Resolver DNS Firewall
                  </h3>
                  <span style={{ fontSize: 16, fontWeight: 500 }}>
                    &rarr;
                  </span>
                </div>
              </button>

              <button
                type="button"
                className="aws-mkt-bento-card aws-mkt-bento-card--crimson"
                onClick={handleSignInToConsole}
              >
                <span className="aws-mkt-bento-tag">Contact us</span>
                <div>
                  <h3 className="aws-mkt-bento-title">Connect with an expert</h3>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>
                    Contact us &rarr;
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Feedback Banner */}
          <div className="aws-mkt-feedback">
            {feedbackState === "idle" && (
              <>
                <div>
                  <h2
                    style={{
                      fontSize: 20,
                      lineHeight: "28px",
                      fontWeight: 600,
                      color: "#000000",
                      margin: "0 0 12px",
                    }}
                  >
                    Did you find what you were looking for today?
                  </h2>
                  <div style={{ fontSize: 14, color: "#2f2c25" }}>
                    Let us know so we can improve the quality of the content on
                    our pages
                  </div>
                </div>
                <div className="aws-mkt-feedback__actions">
                  <button
                    type="button"
                    className="aws-mkt-btn-black"
                    onClick={() => setFeedbackState("comment")}
                  >
                    <span>Yes</span>
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 7V14H2.5A1 1 0 0 1 1.5 13V8A1 1 0 0 1 2.5 7H5ZM5 7L7.5 2A1.5 1.5 0 0 1 10 3.2V6H13.2A1.3 1.3 0 0 1 14.5 7.5L13.5 12.8A1.5 1.5 0 0 1 12 14H5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="aws-mkt-btn-black"
                    onClick={() => setFeedbackState("comment")}
                  >
                    <span>No</span>
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 9V2H2.5A1 1 0 0 0 1.5 3V8A1 1 0 0 0 2.5 9H5ZM5 9L7.5 14A1.5 1.5 0 0 0 10 12.8V10H13.2A1.3 1.3 0 0 0 14.5 8.5L13.5 3.2A1.5 1.5 0 0 0 12 2H5" />
                    </svg>
                  </button>
                </div>
              </>
            )}

            {feedbackState === "comment" && (
              <>
                <div>
                  <h2
                    style={{
                      fontSize: 18,
                      fontWeight: 500,
                      color: "#000000",
                      margin: "0 0 6px",
                    }}
                  >
                    &#10003; Please share any comments or feedback about your
                    experience on our website.
                  </h2>
                  <div style={{ fontSize: 13, color: "#2f2c25" }}>
                    Your feedback helps improve this local Route 53 console
                    clone. Do not submit confidential information.
                  </div>
                </div>
                <div>
                  <textarea
                    className="aws-mkt-feedback__textarea"
                    placeholder="Share what worked or what we can improve*"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                  />
                  <button
                    type="button"
                    className="aws-mkt-btn-black"
                    onClick={() => setFeedbackState("submitted")}
                  >
                    Submit
                  </button>
                </div>
              </>
            )}

            {feedbackState === "submitted" && (
              <div>
                <h2
                  style={{
                    fontSize: 18,
                    fontWeight: 500,
                    color: "#000000",
                    margin: 0,
                  }}
                >
                  &#10003; Thank you for your feedback.
                </h2>
              </div>
            )}
          </div>
        </div>
      </section>
        </>
      )}

      {/* Dark Footer (#13100b) */}
      <footer className="aws-mkt-footer">
        <div className="aws-mkt-container">
          <div className="aws-mkt-footer__top">
            <button
              type="button"
              className="aws-mkt-btn-light"
              onClick={handleCreateAccount}
            >
              {isAuthenticated
                ? "Open Route 53 Console"
                : "Create an AWS account"}
            </button>
            <button
              type="button"
              className="aws-mkt-lang-btn"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
                setUtilityMenu("language");
              }}
            >
              &#127760; {selectedLanguage} &#9662;
            </button>
          </div>

          <div className="aws-mkt-footer__cols">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="aws-mkt-footer__col">
                <h4>{col.title}</h4>
                <ul>
                  {col.links.map((link) => (
                    <li key={link}>
                      <button
                        type="button"
                        className="aws-mkt-footer__link-btn"
                        onClick={handleSignInToConsole}
                      >
                        {link}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="aws-mkt-footer__accordions">
            {FOOTER_COLUMNS.map((col) => {
              const isOpen = openFooterCol === col.title;
              return (
                <div
                  key={col.title}
                  style={{ borderBottom: "1px solid #2f2c25", padding: "12px 0" }}
                >
                  <button
                    type="button"
                    style={{
                      width: "100%",
                      background: "transparent",
                      border: "none",
                      color: "#ffffff",
                      fontSize: 14,
                      fontWeight: 600,
                      display: "flex",
                      justifyContent: "space-between",
                      cursor: "pointer",
                      padding: 0,
                    }}
                    onClick={() =>
                      setOpenFooterCol(isOpen ? null : col.title)
                    }
                  >
                    <span>{col.title}</span>
                    <span>{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <ul
                      style={{
                        listStyle: "none",
                        padding: "10px 0 0",
                        margin: 0,
                        color: "#e3ded6",
                        fontSize: 13,
                      }}
                    >
                      {col.links.map((link) => (
                        <li key={link} style={{ marginBottom: 6 }}>
                          {link}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: "center", margin: "12px 0 36px" }}>
            <button
              type="button"
              className="aws-mkt-footer__link-btn"
              style={{ color: "#ffffff", fontWeight: 500, fontSize: 13 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Back to top &uarr;
            </button>
          </div>

          <div className="aws-mkt-footer__bottom">
            <div className="aws-mkt-footer__legal-col">
              <div>
                Amazon is an equal opportunity employer and does not discriminate
                on the basis of protected veteran status, disability or other
                legally protected status. Veterans, military spouses, and people
                with disabilities are encouraged to apply.
              </div>
              <div className="aws-mkt-footer__legal-links">
                <span>Privacy</span>
                <span>Site terms</span>
                <span>Cookie Preferences</span>
                <span>
                  &copy; 2026, Amazon Web Services, Inc. or its affiliates. All
                  rights reserved.
                </span>
              </div>
            </div>

            <div className="aws-mkt-social-row" aria-label="Social links">
              <button type="button" className="aws-mkt-social-btn" aria-label="X" onClick={handleSignInToConsole}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </button>
              <button type="button" className="aws-mkt-social-btn" aria-label="Facebook" onClick={handleSignInToConsole}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
              </button>
              <button type="button" className="aws-mkt-social-btn" aria-label="LinkedIn" onClick={handleSignInToConsole}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </button>
              <button type="button" className="aws-mkt-social-btn" aria-label="Instagram" onClick={handleSignInToConsole}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </button>
              <button type="button" className="aws-mkt-social-btn" aria-label="Twitch" onClick={handleSignInToConsole}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
                </svg>
              </button>
              <button type="button" className="aws-mkt-social-btn" aria-label="YouTube" onClick={handleSignInToConsole}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </button>
              <button type="button" className="aws-mkt-social-btn" aria-label="Podcasts" onClick={handleSignInToConsole}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="11" r="2.5" fill="currentColor" />
                  <path d="M8.5 15a5.5 5.5 0 1 1 7 0M5.5 18a9.5 9.5 0 1 1 13 0" strokeLinecap="round" />
                  <path d="M12 13.5V21" strokeLinecap="round" />
                </svg>
              </button>
              <button type="button" className="aws-mkt-social-btn" aria-label="Email" onClick={handleSignInToConsole}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M2 7l10 6 10-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Ask AWS Chatbot Panel */}
      {chatOpen && (
        <aside className="aws-mkt-chat-panel" aria-label="Ask AWS assistant">
          <div className="aws-mkt-chat-header">
            <button
              type="button"
              className="aws-mkt-chat-min-btn"
              aria-label="Minimize Ask AWS"
              onClick={() => setChatOpen(false)}
            >
              &minus;
            </button>
            <div className="aws-mkt-chat-title-row">
              <strong style={{ fontSize: 18 }}>Ask AWS</strong>
              <span className="aws-mkt-chat-builtin">built-in</span>
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.4, opacity: 0.95 }}>
              Get helpful guidance and recommendations from AWS generative AI
              assistant.
            </div>
            <form
              className="aws-mkt-chat-input-wrap"
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                setChatAnswer(
                  `Route 53 Demo Assistant: "${chatInput.trim()}" — Sign in to the Route 53 Console to create hosted zones, configure A/AAAA/CNAME/MX/TXT/SRV/CAA records, and test routing policies.`
                );
                setChatInput("");
              }}
            >
              <input
                type="text"
                className="aws-mkt-chat-input"
                placeholder="Ask a question"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button
                type="submit"
                className={`aws-mkt-chat-send ${
                  chatInput.trim() ? "aws-mkt-chat-send--active" : ""
                }`}
                aria-label="Send question"
              >
                &rarr;
              </button>
            </form>
          </div>

          <div className="aws-mkt-chat-body">
            {explainerOn && (
              <div className="aws-mkt-chat-reply">
                <strong>Explainer mode active:</strong> Amazon Route 53
                translates domain names like example.com into IP addresses and
                routes traffic globally.
              </div>
            )}
            <div style={{ fontSize: 13, fontWeight: 600, color: "#13100b" }}>
              Want help getting started?
            </div>
            <div style={{ fontSize: 13, color: "#5f5b53", marginBottom: 4 }}>
              Tell us a little bit about what you&apos;re looking for.
            </div>
            {[
              {
                label: "I want to learn about AWS products and services",
                reply:
                  "Amazon Route 53 provides scalable DNS, domain registration, health checking, Traffic Flow, and VPC Resolver. Click 'Get started with Route 53' to explore the console.",
              },
              {
                label: "I need technical support",
                reply:
                  "Sign in with demo@example.com / Demo@12345 to manage hosted zones and DNS records, or check the How it works section for DNS Resolver & Firewall details.",
              },
              {
                label: "I have an account and billing issue",
                reply:
                  "This is a local Route 53 Console demonstration environment backed by SQLite—no real AWS billing or credentials are required.",
              },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="aws-mkt-chat-chip"
                onClick={() => setChatAnswer(chip.reply)}
              >
                {chip.label}
              </button>
            ))}

            {chatAnswer && (
              <div className="aws-mkt-chat-reply">{chatAnswer}</div>
            )}
          </div>

          <div className="aws-mkt-chat-footer">
            By chatting, you agree to this{" "}
            <span style={{ color: "#005ad2" }}>disclaimer</span>.
          </div>
        </aside>
      )}

      {/* Floating Bottom-Right Explainer & Chatbot Dock */}
      <div className="aws-mkt-floating-dock">
        <div className="aws-mkt-explainer-wrap">
          <span className="aws-mkt-explainer-tooltip">Explainer</span>
          <button
            type="button"
            className={`aws-mkt-explainer-btn ${
              explainerOn ? "aws-mkt-explainer-btn--on" : ""
            }`}
            aria-label="Toggle Explainer"
            aria-pressed={explainerOn}
            onClick={() => setExplainerOn((prev) => !prev)}
          >
            <span className="aws-mkt-explainer-thumb">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M10 3v10M8 3h4M8 13h4M2.5 5.5h5M2.5 8h4M2.5 10.5h5M2.5 5.5v5" strokeLinecap="round" />
              </svg>
            </span>
          </button>
        </div>

        <button
          type="button"
          className={`aws-mkt-chat-trigger ${
            chatOpen ? "aws-mkt-chat-trigger--open" : ""
          }`}
          aria-label="Open Ask AWS chat"
          aria-expanded={chatOpen}
          onClick={() => setChatOpen((prev) => !prev)}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h11A1.5 1.5 0 0 1 17 4.5v8A1.5 1.5 0 0 1 15.5 14H8l-4 3v-3h-.5A1.5 1.5 0 0 1 2 12.5v-8Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
