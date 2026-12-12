import { apiFetch } from "@/services/apiClient";
import type { AuthSession, LoginPayload } from "@/types/auth";

export async function fetchCurrentSession(): Promise<AuthSession> {
  return apiFetch<AuthSession>("/auth/me", { method: "GET" }, { suppressUnauthorizedRedirect: true });
}

export async function loginWithEmail(
  payload: LoginPayload
): Promise<AuthSession> {
  return apiFetch<AuthSession>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    { suppressUnauthorizedRedirect: true }
  );
}

export async function logoutSession(): Promise<void> {
  return apiFetch<void>(
    "/auth/logout",
    { method: "POST" },
    { suppressUnauthorizedRedirect: true }
  );
}
