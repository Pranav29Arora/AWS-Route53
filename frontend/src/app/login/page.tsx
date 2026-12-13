"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Checkbox from "@cloudscape-design/components/checkbox";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/useAuth";
import { ApiClientError } from "@/services/apiClient";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isLoggingIn, login } = useAuth();

  const [experience, setExperience] = useState<"classic" | "new">("classic");
  const [bannerVisible, setBannerVisible] = useState(true);
  const [topMenu, setTopMenu] = useState<"multi" | "lang" | null>(null);
  const [multiSessionEnabled, setMultiSessionEnabled] = useState(false);
  const [selectedLang, setSelectedLang] = useState("English");
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [feedbackSatisfied, setFeedbackSatisfied] = useState<"yes" | "no" | "">("");
  const [feedbackEmail, setFeedbackEmail] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [newExpStep, setNewExpStep] = useState<1 | 2>(1);
  const [newExpHelpOpen, setNewExpHelpOpen] = useState(false);
  const [newExpNote, setNewExpNote] = useState<string | null>(null);
  const [userType] = useState<"iam" | "root">("iam");
  const [accountAlias, setAccountAlias] = useState("");
  const [email, setEmail] = useState("");
  const [iamUsername, setIamUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberAccount, setRememberAccount] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/hosted-zones");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (userType === "root") {
      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        setFormError("Please enter your email address.");
        return;
      }
      if (!password) {
        setFormError("Please enter your password.");
        return;
      }
      try {
        await login({ email: trimmedEmail, password });
      } catch (err) {
        if (err instanceof ApiClientError) {
          setFormError(err.message);
        } else {
          setFormError("Unable to sign in. Verify the backend server is running.");
        }
      }
      return;
    }

    const trimmedUsername = iamUsername.trim();
    if (!trimmedUsername) {
      setFormError("Please enter your IAM username.");
      return;
    }
    if (!password) {
      setFormError("Please enter your password.");
      return;
    }
    try {
      await login(
        trimmedUsername.includes("@")
          ? { email: trimmedUsername, password }
          : { username: trimmedUsername, password }
      );
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message);
      } else {
        setFormError("Unable to sign in. Verify the backend server is running.");
      }
    }
  };

  if (isLoading || isAuthenticated) {
    return (
      <div className="aws-login-page">
        <Box textAlign="center" padding={{ top: "xxxl" }}>
          <SpaceBetween size="s" alignItems="center">
            <Spinner size="large" />
            <Box color="text-body-secondary">
              Checking existing console session...
            </Box>
          </SpaceBetween>
        </Box>
      </div>
    );
  }

  if (experience === "new") {
    const handleNewContinue = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setFormError(null);
      setNewExpNote(null);
      if (newExpStep === 1) {
        if (!email.trim()) {
          setFormError("Please enter your email address or username.");
          return;
        }
        setNewExpStep(2);
        return;
      }
      if (!password) {
        setFormError("Please enter your password.");
        return;
      }
      const trimmed = email.trim();
      void login(
        trimmed.includes("@")
          ? { email: trimmed, password }
          : { username: trimmed, password }
      ).catch((err: unknown) => {
        setFormError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to sign in. Verify the backend server is running."
        );
      });
    };

    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#ffffff",
          color: "#16191f",
          fontFamily:
            '"Amazon Ember", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          display: "flex",
          flexDirection: "column",
        }}
      >
        <header
          style={{
            height: 60,
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#ffffff",
          }}
        >
          <NextLink
            href="/"
            aria-label="Amazon Web Services"
            style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}
          >
            <svg width="46" height="28" viewBox="0 0 64 38" fill="none">
              <text
                x="2"
                y="21"
                fill="#16191f"
                fontSize="23"
                fontWeight="800"
                fontFamily="sans-serif"
              >
                aws
              </text>
              <path
                d="M5 27.5C17 35.5 42 35.5 55 26.5"
                stroke="#16191f"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M50 24L57 25.5L53 31"
                stroke="#16191f"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </NextLink>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              style={{
                height: 32,
                padding: "0 12px",
                borderRadius: 4,
                border: "1px solid #d5dbdb",
                background: "#ffffff",
                color: "#16191f",
                fontSize: 13,
                fontWeight: 500,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                cursor: "default",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="6.5" stroke="#16191f" strokeWidth="1.2" />
                <ellipse cx="8" cy="8" rx="3.2" ry="6.5" stroke="#16191f" strokeWidth="1.2" />
                <path d="M1.8 8H14.2M2.5 5.2H13.5M2.5 10.8H13.5" stroke="#16191f" strokeWidth="1.1" />
              </svg>
              <span>English</span>
              <span style={{ fontSize: 10 }}>&#9662;</span>
            </button>
            <a
              href="/signup"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                height: 32,
                padding: "0 14px",
                borderRadius: 4,
                border: "1px solid #d5dbdb",
                background: "#ffffff",
                color: "#16191f",
                fontSize: 13,
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                textDecoration: "none",
              }}
            >
              Sign up
            </a>
          </div>
        </header>

        <main
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px 16px 68px",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 620,
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: 4,
              padding: "32px 44px 30px",
              boxSizing: "border-box",
            }}
          >
            <h1
              style={{
                margin: "0 0 20px",
                fontSize: 40,
                lineHeight: 1.15,
                fontWeight: 700,
                color: "#16191f",
                letterSpacing: "-0.02em",
              }}
            >
              Sign in to AWS
            </h1>

            {formError && (
              <div style={{ marginBottom: 14 }}>
                <Alert type="error">{formError}</Alert>
              </div>
            )}

            {newExpNote && (
              <div style={{ marginBottom: 14 }}>
                <Alert type="info">{newExpNote}</Alert>
              </div>
            )}

            <form onSubmit={handleNewContinue} noValidate>
              <div style={{ marginBottom: 12 }}>
                <label
                  htmlFor="new-login-email"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#16191f",
                    marginBottom: 6,
                  }}
                >
                  <span>Email</span>
                  <span style={{ fontWeight: 400, color: "#414d5c" }} aria-hidden="true">
                    &#9432;
                  </span>
                </label>
                <input
                  id="new-login-email"
                  type="text"
                  value={email}
                  disabled={isLoggingIn}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  autoComplete="email"
                  style={{
                    width: "100%",
                    height: 36,
                    padding: "0 12px",
                    borderRadius: 4,
                    border: "1px solid #8c959f",
                    fontSize: 13.5,
                    color: "#16191f",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {newExpStep === 2 && (
                <div style={{ marginBottom: 14 }}>
                  <label
                    htmlFor="new-login-password"
                    style={{
                      display: "block",
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#16191f",
                      marginBottom: 6,
                    }}
                  >
                    Password
                  </label>
                  <input
                    id="new-login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    disabled={isLoggingIn}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    autoComplete="current-password"
                    style={{
                      width: "100%",
                      height: 36,
                      padding: "0 12px",
                      borderRadius: 4,
                      border: "1px solid #8c959f",
                      fontSize: 13.5,
                      color: "#16191f",
                      boxSizing: "border-box",
                      marginBottom: 8,
                    }}
                  />
                  <Checkbox
                    checked={showPassword}
                    disabled={isLoggingIn}
                    onChange={({ detail }) => setShowPassword(detail.checked)}
                  >
                    Show Password
                  </Checkbox>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                style={{
                  width: "100%",
                  height: 36,
                  borderRadius: 4,
                  border: "none",
                  background: "#23201b",
                  color: "#ffffff",
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  marginBottom: 18,
                }}
              >
                {isLoggingIn
                  ? "Signing in..."
                  : newExpStep === 1
                    ? "Continue"
                    : "Sign in"}
              </button>
            </form>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 18,
                color: "#5f6b7a",
                fontSize: 12,
              }}
            >
              <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
              <span>OR</span>
              <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: 8,
                marginBottom: 18,
              }}
            >
              {[
                {
                  name: "Google",
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.6 2.8C6.1 7.2 8.8 5 12 5z" />
                      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" />
                      <path fill="#FBBC05" d="M5.2 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.1 0 10 0 12s.6 3.9 1.6 5.6l3.6-2.8z" />
                      <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-5.9-2.2-6.8-5.1L1.6 16.1C3.5 19.9 7.4 23 12 23z" />
                    </svg>
                  ),
                },
                {
                  name: "GitHub",
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="#16191f" aria-hidden="true">
                      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
                    </svg>
                  ),
                },
                {
                  name: "Apple",
                  icon: (
                    <svg width="13" height="14" viewBox="0 0 16 16" fill="#16191f" aria-hidden="true">
                      <path d="M11.18 8.33c-.02-1.83 1.49-2.71 1.56-2.75-.85-1.24-2.17-1.41-2.64-1.43-1.12-.11-2.19.66-2.76.66-.57 0-1.45-.64-2.38-.62-1.23.02-2.36.71-2.99 1.81-1.28 2.22-.33 5.51.92 7.31.61.88 1.34 1.87 2.3 1.83.92-.04 1.27-.59 2.38-.59 1.11 0 1.43.59 2.4.57.99-.02 1.62-.9 2.23-1.78.7-1.02.99-2.01 1.01-2.06-.02-.01-1.93-.74-1.95-2.95zM9.37 3.1c.51-.62.85-1.48.76-2.34-.73.03-1.61.49-2.13 1.1-.47.54-.88 1.41-.77 2.25.81.06 1.63-.41 2.14-1.01z" />
                    </svg>
                  ),
                },
                {
                  name: "Amazon",
                  icon: (
                    <span
                      aria-hidden="true"
                      style={{
                        fontWeight: 800,
                        fontSize: 13,
                        lineHeight: 1,
                        color: "#16191f",
                        fontFamily: "sans-serif",
                      }}
                    >
                      a
                    </span>
                  ),
                },
              ].map((provider) => (
                <button
                  key={provider.name}
                  type="button"
                  onClick={() =>
                    window.open(
                      `/coming-soon?page=oauth-${provider.name.toLowerCase()}`,
                      "_blank",
                      "noopener,noreferrer"
                    )
                  }
                  style={{
                    height: 36,
                    borderRadius: 4,
                    border: "1px solid #d5dbdb",
                    background: "#ffffff",
                    color: "#16191f",
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  {provider.icon}
                  <span>{provider.name}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setExperience("classic");
                  setNewExpStep(1);
                  setFormError(null);
                  setNewExpNote(null);
                }}
                style={{
                  height: 36,
                  borderRadius: 4,
                  border: "1px solid #d5dbdb",
                  background: "#ffffff",
                  color: "#16191f",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="8" cy="5.2" r="2.7" stroke="#16191f" strokeWidth="1.3" />
                  <path d="M2.5 14c.8-2.5 2.7-3.6 5.5-3.6s4.7 1.1 5.5 3.6" stroke="#16191f" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                <span>IAM user</span>
              </button>
            </div>

            <div
              style={{
                background: "#f8f9fa",
                border: "1px solid #d5dbdb",
                borderRadius: 6,
                padding: "10px 12px",
                marginBottom: 16,
                fontSize: 12,
                lineHeight: 1.5,
                color: "#16191f",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <div>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>
                  Demo credentials (Evaluator)
                </div>
                <div style={{ color: "#414d5c" }}>
                  Email: <code>demo@example.com</code> &middot; Password:{" "}
                  <code>Demo@12345</code>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail("demo@example.com");
                  setPassword("Demo@12345");
                  setNewExpStep(2);
                  setFormError(null);
                  setNewExpNote(null);
                }}
                style={{
                  padding: "4px 10px",
                  borderRadius: 999,
                  border: "1px solid #0972d3",
                  background: "#ffffff",
                  color: "#0972d3",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Fill demo
              </button>
            </div>

            <div
              style={{
                fontSize: 12.5,
                lineHeight: 1.5,
                color: "#16191f",
                paddingBottom: 20,
                borderBottom: "1px solid #e5e7eb",
                marginBottom: 18,
              }}
            >
              By continuing and signing in to AWS, you agree to the{" "}
              <span style={{ textDecoration: "underline" }}>
                AWS Customer Agreement &#8599;
              </span>
              , and you acknowledge you have read the{" "}
              <span style={{ textDecoration: "underline" }}>
                AWS Privacy Notice &#8599;
              </span>
              . New users will create an{" "}
              <span style={{ textDecoration: "underline" }}>
                AWS Builder ID &#8599;
              </span>{" "}
              to access AWS accounts.
            </div>

            <div>
              <button
                type="button"
                onClick={() => setNewExpHelpOpen((prev) => !prev)}
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#16191f",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: newExpHelpOpen ? 10 : 0,
                }}
              >
                <span>{newExpHelpOpen ? "⌄" : "›"}</span>
                <span>Need help signing in?</span>
              </button>
              {newExpHelpOpen && (
                <div style={{ fontSize: 12.5, lineHeight: 1.5, color: "#16191f" }}>
                  <p style={{ margin: "0 0 12px" }}>
                    <strong>Sign in with another method:</strong> If you sign in
                    through your company or organization, you may be using IAM
                    Identity Center or IAM federation. Sign in through your
                    access portal or federation URL, not on this page. If
                    you&apos;re using the AWS CLI, start the authentication
                    process in your terminal and refresh this page.
                  </p>
                  <span style={{ textDecoration: "underline" }}>
                    Troubleshoot signing in to AWS &#8599;
                  </span>
                </div>
              )}
            </div>
          </div>
        </main>

        <footer
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            borderTop: "1px solid #eaeded",
            padding: "10px 24px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            fontSize: 11.5,
            color: "#16191f",
            background: "#ffffff",
            zIndex: 20,
          }}
        >
          <span style={{ textDecoration: "underline" }}>Submit Feedback</span>
          <span>
            &copy; 2026, Amazon Web Services, Inc. or its affiliates. &nbsp;|&nbsp;{" "}
            <span style={{ textDecoration: "underline" }}>Privacy &#8599;</span>{" "}
            &nbsp;|&nbsp;{" "}
            <span style={{ textDecoration: "underline" }}>Site Terms &#8599;</span>{" "}
            &nbsp;|&nbsp; This site uses essential cookies. See our{" "}
            <span style={{ textDecoration: "underline" }}>
              Cookie Notice &#8599;
            </span>{" "}
            for more information.
          </span>
        </footer>
      </div>
    );
  }

  return (
    <div className="aws-login-page" style={{ position: "relative" }}>
      {/* Subtle top-right utility links matching AWS Sign-In */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 20,
          padding: "8px 28px 0",
          fontSize: 12,
          color: "#0972d3",
          position: "relative",
          zIndex: 30,
        }}
      >
        <button
          type="button"
          onClick={() => {
            setTopMenu(null);
            setFeedbackSubmitted(false);
            setFeedbackOpen(true);
          }}
          style={{
            background: "transparent",
            border: "none",
            padding: 0,
            color: "#0972d3",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Provide feedback
        </button>

        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() =>
              setTopMenu((prev) => (prev === "multi" ? null : "multi"))
            }
            style={{
              background: "transparent",
              border: "none",
              padding: 0,
              color: topMenu === "multi" ? "#16191f" : "#0972d3",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {multiSessionEnabled
              ? "Multi-session enabled"
              : "Multi-session disabled"}{" "}
            {topMenu === "multi" ? "▲" : "▼"}
          </button>
          {topMenu === "multi" && (
            <div
              role="menu"
              style={{
                position: "absolute",
                top: "calc(100% + 6px)",
                right: 0,
                width: 190,
                background: "#ffffff",
                border: "1px solid #8c959f",
                borderRadius: 8,
                boxShadow: "0 4px 14px rgba(0, 0, 0, 0.12)",
                overflow: "hidden",
                zIndex: 40,
              }}
            >
              <button
                type="button"
                disabled={multiSessionEnabled}
                onClick={() => {
                  setMultiSessionEnabled(true);
                  setTopMenu(null);
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "9px 14px",
                  border: "none",
                  borderBottom: "1px solid #eaeded",
                  background: !multiSessionEnabled ? "#f2f3f3" : "#ffffff",
                  color: multiSessionEnabled ? "#9ba7b6" : "#16191f",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: multiSessionEnabled ? "default" : "pointer",
                }}
              >
                Multi-session enabled
              </button>
              <button
                type="button"
                disabled={!multiSessionEnabled}
                onClick={() => {
                  setMultiSessionEnabled(false);
                  setTopMenu(null);
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "9px 14px",
                  border: "none",
                  borderBottom: "1px solid #eaeded",
                  background: multiSessionEnabled ? "#f2f3f3" : "#ffffff",
                  color: !multiSessionEnabled ? "#9ba7b6" : "#16191f",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: !multiSessionEnabled ? "default" : "pointer",
                }}
              >
                Multi-session disabled
              </button>
              <button
                type="button"
                onClick={() => {
                  setTopMenu(null);
                  window.open(
                    "/coming-soon?page=multi-session",
                    "_blank",
                    "noopener,noreferrer"
                  );
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "9px 14px",
                  border: "none",
                  background: "#ffffff",
                  color: "#16191f",
                  fontSize: 12.5,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                Learn More &#8599;
              </button>
            </div>
          )}
        </div>

        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() =>
              setTopMenu((prev) => (prev === "lang" ? null : "lang"))
            }
            style={{
              background: "transparent",
              border: "none",
              padding: 0,
              color: topMenu === "lang" ? "#16191f" : "#0972d3",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {selectedLang} {topMenu === "lang" ? "▲" : "▼"}
          </button>
          {topMenu === "lang" && (
            <div
              role="menu"
              style={{
                position: "absolute",
                top: "calc(100% + 6px)",
                right: 0,
                width: 170,
                background: "#ffffff",
                border: "1px solid #8c959f",
                borderRadius: 8,
                boxShadow: "0 4px 14px rgba(0, 0, 0, 0.12)",
                overflow: "hidden",
                zIndex: 40,
              }}
            >
              {[
                "English",
                "Deutsch",
                "Español",
                "Français",
                "日本語",
                "한국어",
                "Português",
                "中文(简体)",
              ].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setSelectedLang(lang);
                    setTopMenu(null);
                  }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "8px 14px",
                    border: "none",
                    borderBottom: "1px solid #f2f3f3",
                    background:
                      selectedLang === lang ? "#f2f3f3" : "#ffffff",
                    color: "#16191f",
                    fontSize: 12.5,
                    fontWeight: selectedLang === lang ? 700 : 500,
                    cursor: "pointer",
                  }}
                >
                  {lang}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top centered AWS logo mark matching AWS Sign-In */}
      <header className="aws-login-header" style={{ paddingTop: 0, paddingBottom: 4 }}>
        <NextLink
          href="/"
          aria-label="Back to Amazon Route 53 landing page"
        >
          <svg width="78" height="46" viewBox="0 0 80 46" fill="none">
            <text
              x="8"
              y="26"
              fill="#232f3e"
              fontSize="26"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              aws
            </text>
            <path
              d="M12 33C26 42 52 42 67 32"
              stroke="#FF9900"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <path
              d="M61 30L69 31.5L65 37.5"
              stroke="#FF9900"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </NextLink>
      </header>

      <main className="aws-login-shell" style={{ maxWidth: 940 }}>
        {/* Top blue info banner matching AWS Sign-In announcement strip */}
        {bannerVisible && (
          <div
            className="aws-login-banner"
            role="region"
            aria-label="AWS sign-in announcement"
            style={{
              border: "1.5px solid #0972d3",
              background: "#f2f8fd",
              borderRadius: 12,
              padding: "14px 18px",
              marginBottom: 22,
              alignItems: "flex-start",
            }}
          >
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span
                aria-hidden="true"
                style={{
                  color: "#0972d3",
                  fontWeight: 700,
                  fontSize: 16,
                  lineHeight: "20px",
                }}
              >
                &#9432;
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 12.5, color: "#16191f", marginBottom: 2 }}>
                  AWS sign-in is getting an update
                </div>
                <div style={{ fontSize: 12.5, lineHeight: 1.4, color: "#16191f" }}>
                  Starting in mid-2026,{" "}
                  <span style={{ color: "#0972d3", textDecoration: "underline" }}>
                    Amazon Web Services (AWS)
                  </span>{" "}
                  is introducing updates to the AWS sign-in and sign-up pages. These
                  updates include new options for how you create and access your
                  account.{" "}
                  <span
                    style={{
                      color: "#0972d3",
                      textDecoration: "underline",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Learn more &#8599;
                  </span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => setExperience("new")}
                style={{
                  background: "#ffffff",
                  border: "1.5px solid #414d5c",
                  borderRadius: 999,
                  padding: "4px 14px",
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: "#414d5c",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Change to new experience
              </button>
              <button
                type="button"
                aria-label="Dismiss announcement"
                onClick={() => setBannerVisible(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  padding: "2px 4px",
                  fontSize: 18,
                  lineHeight: 1,
                  color: "#414d5c",
                  cursor: "pointer",
                }}
              >
                &times;
              </button>
            </div>
          </div>
        )}

        {/* Two-column AWS Sign-In card + Lightsail Promo card */}
        <div
          className="aws-login-grid"
        >
          <div className="aws-login-classic-card-wrap">
            <div
              className="aws-login-card-panel aws-login-card-panel--classic"
              style={{ borderRadius: 14, padding: "18px 20px 18px" }}
            >
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                <SpaceBetween size="s">
                  <h1
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      margin: "0 0 2px",
                      lineHeight: 1.3,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span>
                      {userType === "iam"
                        ? "IAM user sign in"
                        : "Root user sign in"}
                    </span>
                    <span
                      style={{
                        fontSize: 14,
                        color: "#0972d3",
                        fontWeight: 400,
                      }}
                      aria-hidden="true"
                    >
                      &#9432;
                    </span>
                  </h1>

                  {formError && <Alert type="error">{formError}</Alert>}

                  {userType === "iam" ? (
                    <>
                      <FormField
                        label={
                          <span>
                            Account ID or alias{" "}
                            <span style={{ color: "#0972d3", fontWeight: 400 }}>
                              (Don&apos;t have?)
                            </span>
                          </span>
                        }
                        controlId="login-alias"
                      >
                        <Input
                          controlId="login-alias"
                          name="accountAlias"
                          value={accountAlias}
                          disabled={isLoggingIn}
                          placeholder=""
                          onChange={({ detail }) => setAccountAlias(detail.value)}
                        />
                      </FormField>

                      <div style={{ paddingTop: 4, paddingBottom: 2 }}>
                        <Checkbox
                          checked={rememberAccount}
                          disabled={isLoggingIn}
                          onChange={({ detail }) =>
                            setRememberAccount(detail.checked)
                          }
                        >
                          Remember this account
                        </Checkbox>
                      </div>

                      <FormField label="IAM username" controlId="login-iam-user">
                        <Input
                          controlId="login-iam-user"
                          name="username"
                          value={iamUsername}
                          disabled={isLoggingIn}
                          placeholder=""
                          autoComplete="username"
                          onChange={({ detail }) => {
                            setIamUsername(detail.value);
                            if (formError) setFormError(null);
                          }}
                        />
                      </FormField>
                    </>
                  ) : (
                    <FormField label="Email address" controlId="login-email">
                      <Input
                        controlId="login-email"
                        name="email"
                        type="email"
                        value={email}
                        disabled={isLoggingIn}
                        placeholder="username@example.com"
                        autoComplete="email"
                        inputMode="email"
                        onChange={({ detail }) => {
                          setEmail(detail.value);
                          if (formError) setFormError(null);
                        }}
                      />
                    </FormField>
                  )}

                  <FormField label="Password" controlId="login-password">
                    <Input
                      controlId="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      disabled={isLoggingIn}
                      placeholder=""
                      autoComplete="current-password"
                      onChange={({ detail }) => {
                        setPassword(detail.value);
                        if (formError) setFormError(null);
                      }}
                    />
                  </FormField>

                  <div className="aws-login-show-row" style={{ paddingTop: 4, paddingBottom: 4 }}>
                    <Checkbox
                      checked={showPassword}
                      disabled={isLoggingIn}
                      onChange={({ detail }) => setShowPassword(detail.checked)}
                    >
                      Show Password
                    </Checkbox>
                    <a
                      href="/coming-soon?page=having-trouble"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: 12,
                        color: "#0972d3",
                        textDecoration: "underline",
                      }}
                    >
                      Having trouble?
                    </a>
                  </div>

                  <button
                    type="submit"
                    className="aws-login-orange-btn"
                    style={{ borderRadius: 999, height: 32, fontSize: 13 }}
                    disabled={isLoggingIn}
                  >
                    {isLoggingIn && <Spinner />}
                    <span>{isLoggingIn ? "Signing in..." : "Sign in"}</span>
                  </button>

                  <a
                    href="/coming-soon?page=root-signin"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aws-login-outline-btn"
                    style={{ borderRadius: 999, height: 32, fontSize: 13 }}
                  >
                    Sign in using root user email
                  </a>

                  <div style={{ textAlign: "center", paddingTop: 2 }}>
                    <NextLink
                      href="/signup"
                      style={{
                        color: "#0972d3",
                        fontSize: 13,
                        fontWeight: 700,
                        textDecoration: "none",
                      }}
                    >
                      Create a new AWS account
                    </NextLink>
                  </div>

                  <div
                    style={{
                      background: "#f8f9fa",
                      border: "1px solid #d5dbdb",
                      borderRadius: 6,
                      padding: "10px 12px",
                      fontSize: 12,
                      lineHeight: 1.45,
                      color: "#16191f",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontWeight: 700 }}>
                        Demo credentials (Evaluator)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountAlias("123456789012");
                          setIamUsername("demo-admin");
                          setPassword("Demo@12345");
                          setFormError(null);
                        }}
                        style={{
                          padding: "2px 10px",
                          borderRadius: 999,
                          border: "1px solid #0972d3",
                          background: "#ffffff",
                          color: "#0972d3",
                          fontSize: 11.5,
                          fontWeight: 700,
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        Fill demo
                      </button>
                    </div>
                    <div style={{ color: "#414d5c" }}>
                      IAM username: <code>demo-admin</code> (or{" "}
                      <code>demo@example.com</code>)
                    </div>
                    <div style={{ color: "#414d5c" }}>
                      Password: <code>Demo@12345</code>
                    </div>
                  </div>
                </SpaceBetween>
              </form>
            </div>

            <div className="aws-login-legal" style={{ fontSize: 11.5, lineHeight: 1.45 }}>
              By continuing, you agree to{" "}
              <span style={{ color: "#0972d3", textDecoration: "underline" }}>
                AWS Customer Agreement
              </span>{" "}
              or other agreement for AWS services, and the{" "}
              <span style={{ color: "#0972d3", textDecoration: "underline" }}>
                Privacy Notice
              </span>
              . This site uses essential cookies. See our{" "}
              <span style={{ color: "#0972d3", textDecoration: "underline" }}>
                Cookie Notice
              </span>{" "}
              for more information.
            </div>
          </div>

          {/* Right Amazon Lightsail Promo visual matching AWS Sign-In */}
          <div className="aws-login-promo">
            <div style={{ maxWidth: 270, position: "relative", zIndex: 1 }}>
              <div
                style={{
                  fontSize: 31,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  marginBottom: 10,
                }}
              >
                Amazon Lightsail
              </div>
              <div
                style={{
                  fontSize: 17,
                  lineHeight: 1.4,
                  color: "#f3f4f6",
                  marginBottom: 22,
                }}
              >
                Lightsail is the easiest way to get started on AWS
              </div>
              <button
                type="button"
                onClick={() => router.push("/")}
                style={{
                  background: "rgba(0,0,0,0.45)",
                  border: "1px solid #ffffff",
                  borderRadius: 2,
                  color: "#ffffff",
                  padding: "7px 16px",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Learn more &raquo;
              </button>
            </div>

            {/* White-outline thumbs-up robot SVG matching AWS Lightsail banner */}
            <svg
              width="185"
              height="150"
              viewBox="0 0 170 140"
              fill="none"
              aria-hidden="true"
              style={{
                position: "absolute",
                right: 16,
                bottom: 12,
                pointerEvents: "none",
              }}
            >
              <line x1="10" y1="132" x2="155" y2="132" stroke="#ffffff" strokeWidth="1.6" />
              <line x1="128" y1="132" x2="138" y2="132" stroke="#ffffff" strokeWidth="1.6" />
              {/* Robot antenna + head */}
              <line x1="78" y1="18" x2="82" y2="30" stroke="#ffffff" strokeWidth="1.8" />
              <rect x="60" y="30" width="44" height="32" rx="14" stroke="#ffffff" strokeWidth="1.8" />
              <rect x="67" y="38" width="30" height="14" rx="6" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="76" cy="45" r="2.2" fill="#ffffff" />
              <circle cx="88" cy="45" r="2.2" fill="#ffffff" />
              {/* Body */}
              <rect x="66" y="66" width="32" height="34" rx="6" stroke="#ffffff" strokeWidth="1.8" />
              <circle cx="82" cy="82" r="7" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="82" cy="82" r="3" stroke="#ffffff" strokeWidth="1.4" />
              {/* Left arm on hip */}
              <path d="M66 72L52 84L64 94" stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round" />
              {/* Right arm thumbs up */}
              <path d="M98 76L114 78L118 64" stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round" />
              <rect x="113" y="54" width="12" height="12" rx="3" stroke="#ffffff" strokeWidth="1.6" />
              <line x1="119" y1="54" x2="119" y2="48" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
              {/* Legs */}
              <line x1="75" y1="100" x2="73" y2="132" stroke="#ffffff" strokeWidth="1.8" />
              <line x1="89" y1="100" x2="91" y2="132" stroke="#ffffff" strokeWidth="1.8" />
            </svg>
          </div>
        </div>
      </main>

      <footer className="aws-login-footer">
        &copy; 2026, Amazon Web Services, Inc. or its affiliates. All rights
        reserved.
      </footer>

      {feedbackOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Feedback for AWS Sign-in"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 100,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 480,
              background: "#ffffff",
              borderRadius: 12,
              boxShadow: "0 16px 40px rgba(0, 0, 0, 0.24)",
              padding: "20px 24px",
              color: "#16191f",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                Feedback for AWS Sign-in
              </h2>
              <button
                type="button"
                aria-label="Close feedback modal"
                onClick={() => setFeedbackOpen(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: 20,
                  lineHeight: 1,
                  color: "#414d5c",
                  cursor: "pointer",
                }}
              >
                &times;
              </button>
            </div>

            {feedbackSubmitted ? (
              <div>
                <Alert type="success">
                  Thank you for your feedback! (Local demonstration modal — no
                  data was transmitted.)
                </Alert>
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
                  <button
                    type="button"
                    onClick={() => setFeedbackOpen(false)}
                    className="aws-login-orange-btn"
                    style={{ width: "auto", padding: "0 20px", height: 32 }}
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setFeedbackSubmitted(true);
                }}
              >
                <p style={{ margin: "0 0 12px", fontSize: 12.5, color: "#16191f" }}>
                  Thank you for taking the time to provide feedback.
                </p>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 2 }}>
                    Type
                  </div>
                  <div style={{ fontSize: 11.5, color: "#414d5c", marginBottom: 6 }}>
                    Choose the type of feedback you are submitting.
                  </div>
                  <select
                    value={feedbackType}
                    onChange={(e) => setFeedbackType(e.target.value)}
                    style={{
                      width: "100%",
                      height: 32,
                      borderRadius: 6,
                      border: "1px solid #8c959f",
                      padding: "0 10px",
                      fontSize: 12.5,
                      background: "#ffffff",
                    }}
                  >
                    <option value="">Select feedback type</option>
                    <option value="general">General feedback</option>
                    <option value="feature">Feature request</option>
                    <option value="bug">Report an issue</option>
                  </select>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                    Enter your message below
                  </div>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={feedbackMsg}
                    onChange={(e) => setFeedbackMsg(e.target.value)}
                    style={{
                      width: "100%",
                      borderRadius: 6,
                      border: "1px solid #8c959f",
                      padding: 8,
                      fontSize: 12.5,
                      boxSizing: "border-box",
                    }}
                  />
                  <div style={{ fontSize: 11, color: "#414d5c", marginTop: 2 }}>
                    {1000 - feedbackMsg.length} characters available. Do not
                    disclose any personal, commercially sensitive, or
                    confidential information.
                  </div>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                    Are you satisfied with your experience?
                  </div>
                  <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, marginBottom: 3 }}>
                    <input
                      type="radio"
                      name="fb-satisfied"
                      checked={feedbackSatisfied === "yes"}
                      onChange={() => setFeedbackSatisfied("yes")}
                    />
                    <span>Yes</span>
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
                    <input
                      type="radio"
                      name="fb-satisfied"
                      checked={feedbackSatisfied === "no"}
                      onChange={() => setFeedbackSatisfied("no")}
                    />
                    <span>No</span>
                  </label>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                    We may want to contact you about your feedback. If you agree,
                    provide your email address. <i>- optional</i>
                  </div>
                  <input
                    type="email"
                    value={feedbackEmail}
                    onChange={(e) => setFeedbackEmail(e.target.value)}
                    placeholder="email@example.com"
                    style={{
                      width: "100%",
                      height: 32,
                      borderRadius: 6,
                      border: "1px solid #8c959f",
                      padding: "0 10px",
                      fontSize: 12.5,
                      boxSizing: "border-box",
                    }}
                  />
                  <div style={{ fontSize: 11, color: "#414d5c", marginTop: 3 }}>
                    Personal information you provide to us will be handled in
                    accordance with the AWS Privacy Notice
                    (https://aws.amazon.com/privacy/).
                  </div>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 2 }}>
                    File attachment
                  </div>
                  <div style={{ fontSize: 11, color: "#414d5c", marginBottom: 6 }}>
                    Attach images to show us what you are referencing with your
                    feedback. Please don&apos;t attach images with Personal
                    Identifiable Information (PII) information
                  </div>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "4px 12px",
                      borderRadius: 999,
                      border: "1.5px solid #0972d3",
                      color: "#0972d3",
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <span>&#8682; Choose files</span>
                    <input type="file" style={{ display: "none" }} />
                  </label>
                  <div style={{ fontSize: 11, color: "#414d5c", marginTop: 4 }}>
                    File size cannot be more than 100MB
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setFeedbackOpen(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#0972d3",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                      padding: "0 12px",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="aws-login-orange-btn"
                    style={{ width: "auto", padding: "0 18px", height: 32 }}
                  >
                    Submit
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
