"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useNotifications } from "@/providers/NotificationProvider";
import {
  ApiClientError,
  registerUnauthorizedHandler,
} from "@/services/apiClient";
import {
  fetchCurrentSession,
  loginWithEmail,
  logoutSession,
} from "@/services/authApi";
import type { AuthSession, LoginPayload, UserProfile } from "@/types/auth";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

interface AuthContextValue {
  user: UserProfile | null;
  expiresAt: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isLoggingIn: boolean;
  isLoggingOut: boolean;
  login: (payload: LoginPayload) => Promise<AuthSession>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const { notify } = useNotifications();
  const handlingExpiredRef = useRef(false);

  const sessionQuery = useQuery<AuthSession | null, ApiClientError>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        return await fetchCurrentSession();
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          return null;
        }
        throw err;
      }
    },
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    registerUnauthorizedHandler((code) => {
      if (handlingExpiredRef.current) {
        return;
      }
      handlingExpiredRef.current = true;
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      queryClient.removeQueries({
        predicate: (q) => q.queryKey[0] !== "auth" && q.queryKey[0] !== "health",
      });

      if (pathname !== "/login") {
        notify({
          type: "warning",
          header:
            code === "SESSION_EXPIRED"
              ? "Session expired"
              : "Authentication required",
          content: "Please sign in to continue using the Route 53 Console.",
        });
        router.replace("/login");
      }

      window.setTimeout(() => {
        handlingExpiredRef.current = false;
      }, 1000);
    });

    return () => registerUnauthorizedHandler(null);
  }, [notify, pathname, queryClient, router]);

  const loginMutation = useMutation<AuthSession, ApiClientError, LoginPayload>({
    mutationFn: loginWithEmail,
    onSuccess: (session) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, session);
      notify({
        type: "success",
        header: `Signed in as ${session.user.username}`,
        content: `Authenticated (${session.user.email}) for the mock Route 53 Console.`,
      });
      router.replace("/hosted-zones");
    },
  });

  const logoutMutation = useMutation<void, ApiClientError, void>({
    mutationFn: logoutSession,
    onSettled: () => {
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      queryClient.removeQueries({
        predicate: (q) => q.queryKey[0] !== "auth" && q.queryKey[0] !== "health",
      });
      notify({
        type: "info",
        header: "Signed out",
        content: "Your Route 53 Console session has been ended.",
      });
      router.replace("/login");
    },
  });

  const login = useCallback(
    (payload: LoginPayload) => loginMutation.mutateAsync(payload),
    [loginMutation]
  );

  const logout = useCallback(
    () => logoutMutation.mutateAsync(),
    [logoutMutation]
  );

  const sessionData = sessionQuery.data ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      user: sessionData?.user ?? null,
      expiresAt: sessionData?.expires_at ?? null,
      isLoading: sessionQuery.isLoading,
      isAuthenticated: Boolean(sessionData?.user),
      isLoggingIn: loginMutation.isPending,
      isLoggingOut: logoutMutation.isPending,
      login,
      logout,
    }),
    [
      sessionData,
      sessionQuery.isLoading,
      loginMutation.isPending,
      logoutMutation.isPending,
      login,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return ctx;
}
