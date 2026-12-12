"use client";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Container from "@cloudscape-design/components/container";
import Form from "@cloudscape-design/components/form";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import Input from "@cloudscape-design/components/input";
import KeyValuePairs from "@cloudscape-design/components/key-value-pairs";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import TopNavigation from "@cloudscape-design/components/top-navigation";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AwsConsoleFooter } from "@/components/layout/AwsConsoleFooter";
import { useAuth } from "@/hooks/useAuth";
import { useThemeMode } from "@/providers/ThemeProvider";
import { ApiClientError } from "@/services/apiClient";

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "Demo@12345";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isLoggingIn, login } = useAuth();
  const { themeMode, toggleThemeMode } = useThemeMode();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/hosted-zones");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFormError("Please enter your demo email address.");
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
  };

  const handleFillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setFormError(null);
  };

  if (isLoading || isAuthenticated) {
    return (
      <div className="aws-console-wrapper">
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
    <div className="aws-console-wrapper">
      <div id="aws-top-nav" style={{ position: "sticky", top: 0, zIndex: 1002 }}>
        <TopNavigation
          visualContext="top-navigation"
          identity={{
            href: "/login",
            title: "Amazon Route 53 — Demo Console",
            logo: {
              src: "/route53-mark.svg",
              alt: "Amazon Route 53",
            },
            onFollow: (e) => e.preventDefault(),
          }}
          utilities={[
            {
              type: "button",
              text: themeMode === "dark" ? "Light" : "Dark",
              iconName: "light-dark",
              ariaLabel: "Toggle color theme",
              onClick: toggleThemeMode,
            },
          ]}
        />
      </div>

      <main className="aws-login-main">
        <div className="aws-login-card">
          <SpaceBetween size="l">
            <Alert
              type="info"
              header="Demonstration application — Mock AWS authentication"
            >
              This is a local technical clone of the AWS Route 53 Management
              Console. Do <strong>not</strong> enter real AWS IAM or root
              account credentials.
            </Alert>

            <Container
              header={
                <Header
                  variant="h1"
                  description="Sign in using the mock demonstration account to access Hosted Zones."
                >
                  Sign in
                </Header>
              }
            >
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                <Form
                  actions={
                    <SpaceBetween direction="horizontal" size="xs">
                      <Button
                        formAction="none"
                        disabled={isLoggingIn}
                        onClick={handleFillDemo}
                      >
                        Use demo credentials
                      </Button>
                      <Button
                        variant="primary"
                        loading={isLoggingIn}
                        disabled={isLoggingIn}
                        formAction="submit"
                      >
                        Sign in
                      </Button>
                    </SpaceBetween>
                  }
                  errorText={formError}
                >
                  <SpaceBetween size="m">
                    <FormField
                      label="Email address"
                      description="Mock console email address"
                      controlId="login-email"
                    >
                      <Input
                        controlId="login-email"
                        name="email"
                        type="email"
                        value={email}
                        disabled={isLoggingIn}
                        placeholder="demo@example.com"
                        autoComplete="email"
                        inputMode="email"
                        onChange={({ detail }) => {
                          setEmail(detail.value);
                          if (formError) setFormError(null);
                        }}
                      />
                    </FormField>

                    <FormField
                      label="Password"
                      description="Use the toggle to show or hide your password"
                      controlId="login-password"
                    >
                      <div className="aws-password-row">
                        <div className="aws-password-row__input">
                          <Input
                            controlId="login-password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            disabled={isLoggingIn}
                            placeholder="Enter password"
                            autoComplete="current-password"
                            onChange={({ detail }) => {
                              setPassword(detail.value);
                              if (formError) setFormError(null);
                            }}
                          />
                        </div>
                        <Button
                          formAction="none"
                          iconName={showPassword ? "unlocked" : "lock-private"}
                          ariaLabel={
                            showPassword ? "Hide password" : "Show password"
                          }
                          disabled={isLoggingIn}
                          onClick={() => setShowPassword((prev) => !prev)}
                        >
                          {showPassword ? "Hide" : "Show"}
                        </Button>
                      </div>
                    </FormField>
                  </SpaceBetween>
                </Form>
              </form>
            </Container>

            <Container
              header={
                <Header variant="h3">Demo credentials (Local SQLite)</Header>
              }
            >
              <KeyValuePairs
                columns={2}
                items={[
                  { label: "Demo email", value: <code>{DEMO_EMAIL}</code> },
                  { label: "Demo password", value: <code>{DEMO_PASSWORD}</code> },
                ]}
              />
            </Container>
          </SpaceBetween>
        </div>
      </main>

      <AwsConsoleFooter />
    </div>
  );
}
