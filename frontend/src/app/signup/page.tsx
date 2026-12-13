"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Checkbox from "@cloudscape-design/components/checkbox";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/useAuth";
import { ApiClientError } from "@/services/apiClient";

export default function SignupPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isRegistering, register } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [advancedMode, setAdvancedMode] = useState(false);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [providerNote, setProviderNote] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/hosted-zones");
    }
  }, [isAuthenticated, isLoading, router]);

  const validateEmail = (): boolean => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setFormError("Please enter a valid email address.");
      return false;
    }
    return true;
  };

  const handleStep1Submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setProviderNote(null);
    if (!validateEmail()) return;

    if (!username.trim()) {
      const prefix = email
        .trim()
        .split("@")[0]
        .replace(/[^a-zA-Z0-9._-]/g, "-")
        .slice(0, 32);
      setUsername(prefix.length >= 2 ? prefix : "aws-user");
    }
    setStep(2);
  };

  const handleFinalSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setProviderNote(null);

    if (!validateEmail()) {
      setStep(1);
      return;
    }

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !/^[a-zA-Z0-9._-]{2,64}$/.test(trimmedUsername)) {
      setFormError(
        "AWS account name must be 2-64 characters using letters, numbers, dots, underscores, or hyphens."
      );
      return;
    }
    if (password.length < 6) {
      setFormError("Password must be at least 6 characters long.");
      return;
    }

    try {
      await register({
        email: email.trim(),
        username: trimmedUsername,
        password,
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message);
      } else {
        setFormError(
          "Unable to create account. Verify the backend server is running."
        );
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
      {/* Top Header matching signin.aws.amazon.com/signup?request_type=builderId */}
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
        <Link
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
        </Link>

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
            href="/login"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              height: 32,
              padding: "0 14px",
              borderRadius: 6,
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
            Sign in
          </a>
        </div>
      </header>

      {/* Main Centered Cards */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "14px 16px 64px",
          gap: 16,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 620,
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: 4,
            padding: "32px 44px 28px",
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
            {advancedMode ? "Sign up with advanced features" : "Sign up for AWS"}
          </h1>
          <Box variant="small">Local demo. Use a fictional email and a unique test password.</Box>

          {/* Orange USD $200 Credits Banner */}
          <div
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 4,
              padding: "16px 18px",
              display: "flex",
              alignItems: "flex-start",
              gap: 16,
              marginBottom: 22,
              background: "#ffffff",
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 2,
                background: "#ff6200",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-hidden="true"
            >
              <svg width="38" height="38" viewBox="0 0 36 36" fill="none">
                <circle cx="9.5" cy="9.5" r="3.2" fill="#16191f" />
                <circle cx="26.5" cy="9.5" r="3.2" fill="#16191f" />
                <circle cx="18" cy="18" r="5.2" fill="#16191f" />
                <circle cx="9.5" cy="26.5" r="3.2" fill="#16191f" />
                <circle cx="26.5" cy="26.5" r="3.2" fill="#16191f" />
              </svg>
            </div>
            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#16191f",
                  marginBottom: 4,
                }}
              >
                Get up to USD $200 in credits for most new customers
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  lineHeight: 1.45,
                  color: "#414d5c",
                }}
              >
                Start with USD $100 in AWS credits, plus earn up to USD $100 by
                completing various activities. Try out select AWS services for
                free up to 6 months.
              </div>
            </div>
          </div>

          {formError && (
            <div style={{ marginBottom: 14 }}>
              <Alert type="error">{formError}</Alert>
            </div>
          )}

          {providerNote && (
            <div style={{ marginBottom: 14 }}>
              <Alert type="info">{providerNote}</Alert>
            </div>
          )}

          {step === 1 && !advancedMode ? (
            <form onSubmit={handleStep1Submit} noValidate>
              <div style={{ marginBottom: 14 }}>
                <label
                  htmlFor="signup-email"
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#16191f",
                    marginBottom: 6,
                  }}
                >
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Enter your email"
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

              <button
                type="submit"
                style={{
                  width: "100%",
                  height: 36,
                  borderRadius: 4,
                  border: "1px solid #d5dbdb",
                  background: "#f4f5f7",
                  color: "#16191f",
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  marginBottom: 18,
                }}
              >
                Continue with email
              </button>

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
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 10,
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
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 7,
                    }}
                  >
                    {provider.icon}
                    <span>{provider.name}</span>
                  </button>
                ))}
              </div>
            </form>
          ) : (
            <form onSubmit={(e) => void handleFinalSubmit(e)} noValidate>
              <div style={{ marginBottom: 14 }}>
                <label
                  htmlFor="signup-email-full"
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#16191f",
                    marginBottom: 6,
                  }}
                >
                  Email
                </label>
                <input
                  id="signup-email-full"
                  type="email"
                  value={email}
                  disabled={isRegistering}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Enter your email"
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

              <div style={{ marginBottom: 14 }}>
                <label
                  htmlFor="signup-username"
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#16191f",
                    marginBottom: 6,
                  }}
                >
                  AWS account name (IAM / display username)
                </label>
                <input
                  id="signup-username"
                  type="text"
                  value={username}
                  disabled={isRegistering}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. pranav-admin"
                  autoComplete="username"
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

              <div style={{ marginBottom: 10 }}>
                <label
                  htmlFor="signup-password"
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
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  disabled={isRegistering}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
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

              <div style={{ marginBottom: 16 }}>
                <Checkbox
                  checked={showPassword}
                  disabled={isRegistering}
                  onChange={({ detail }) => setShowPassword(detail.checked)}
                >
                  Show password
                </Checkbox>
              </div>

              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <button
                  type="button"
                  disabled={isRegistering}
                  onClick={() => {
                    setStep(1);
                    setAdvancedMode(false);
                    setFormError(null);
                  }}
                  style={{
                    height: 38,
                    padding: "0 16px",
                    borderRadius: 4,
                    border: "1px solid #d5dbdb",
                    background: "#ffffff",
                    color: "#16191f",
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isRegistering}
                  style={{
                    flex: 1,
                    height: 38,
                    borderRadius: 4,
                    border: "none",
                    background: "#ff9900",
                    color: "#000716",
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {isRegistering ? "Creating account..." : "Create AWS account"}
                </button>
              </div>
            </form>
          )}

          <div
            style={{
              fontSize: 12.5,
              lineHeight: 1.5,
              color: "#16191f",
            }}
          >
            By continuing and signing up to AWS, you agree to the{" "}
            <span style={{ color: "#16191f", textDecoration: "underline" }}>
              AWS Customer Agreement &#8599;
            </span>
            , and you acknowledge you have read the{" "}
            <span style={{ color: "#16191f", textDecoration: "underline" }}>
              AWS Privacy Notice &#8599;
            </span>
            . New users will create an{" "}
            <span style={{ color: "#16191f", textDecoration: "underline" }}>
              AWS Builder ID &#8599;
            </span>{" "}
            to access AWS accounts.
          </div>
        </div>

        {/* Second Card: Sign up with advanced features */}
        {!advancedMode && step === 1 && (
          <div
            style={{
              width: "100%",
              maxWidth: 620,
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: 4,
              padding: "26px 44px",
              boxSizing: "border-box",
            }}
          >
            <h2
              style={{
                margin: "0 0 10px",
                fontSize: 19,
                fontWeight: 700,
                color: "#16191f",
              }}
            >
              Sign up with advanced features
            </h2>
            <p
              style={{
                margin: "0 0 16px",
                fontSize: 13.5,
                lineHeight: 1.5,
                color: "#16191f",
              }}
            >
              Continue with advanced features if you have regulated workloads,
              want complete control over where your content is stored, or
              require advanced features right away, such as specialized
              networking and security services.{" "}
              <span style={{ color: "#16191f", textDecoration: "underline" }}>
                Compare sign-up options &#8599;
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                setAdvancedMode(true);
                setStep(2);
                setFormError(null);
                setProviderNote(null);
              }}
              style={{
                height: 36,
                padding: "0 16px",
                borderRadius: 4,
                border: "1px solid #8c959f",
                background: "#ffffff",
                color: "#16191f",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Continue with advanced features
            </button>
          </div>
        )}
      </main>

      {/* Bottom Legal Footer pinned like screenshot */}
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
