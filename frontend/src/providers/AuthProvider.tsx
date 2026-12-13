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
  registerAccount,
} from "@/services/authApi";
import type {
  AuthSession,
  LoginPayload,
  RegisterPayload,
  UserProfile,
} from "@/types/auth";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

interface AuthContextValue {
  user: UserProfile | null;
  expiresAt: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isLoggingIn: boolean;
  isRegistering: boolean;
  isLoggingOut: boolean;
  login: (payload: LoginPayload) => Promise<AuthSession>;
  register: (payload: RegisterPayload) => Promise<AuthSession>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const { notify, clearNotifications } = useNotifications();
  const handlingExpiredRef = useRef(false);

  const clearPrivateState = useCallback(() => {
    clearNotifications();
    queryClient.removeQueries({
      predicate: (q) => q.queryKey[0] !== "auth" && q.queryKey[0] !== "health",
    });
  }, [clearNotifications, queryClient]);

  const sessionQuery = useQuery<AuthSession | null, ApiClientError>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        const session = await fetchCurrentSession();
        const previous = queryClient.getQueryData<AuthSession | null>(AUTH_QUERY_KEY);
        if (previous && previous.user.id !== session.user.id) clearPrivateState();
        return session;
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          clearPrivateState();
          return null;
        }
        throw err;
      }
    },
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: "always",
  });

  useEffect(() => {
    registerUnauthorizedHandler((code) => {
      if (handlingExpiredRef.current) {
        return;
      }
      handlingExpiredRef.current = true;
      clearPrivateState();
      queryClient.setQueryData(AUTH_QUERY_KEY, null);

      if (pathname !== "/login" && pathname !== "/signup" && pathname !== "/") {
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
  }, [clearPrivateState, notify, pathname, queryClient, router]);

  const loginMutation = useMutation<AuthSession, ApiClientError, LoginPayload>({
    mutationFn: loginWithEmail,
    onSuccess: (session) => {
      clearNotifications();
      queryClient.setQueryData(AUTH_QUERY_KEY, session);
      notify({
        type: "success",
        header: `Signed in as ${session.user.username}`,
        content: `Authenticated (${session.user.email}) for the mock Route 53 Console.`,
      });
      router.replace("/hosted-zones");
    },
  });

  const registerMutation = useMutation<AuthSession, ApiClientError, RegisterPayload>({
    mutationFn: async (payload) => {
      await registerAccount(payload);
      return loginWithEmail({
        email: payload.email,
        password: payload.password,
      });
    },
    onSuccess: (session) => {
      clearNotifications();
      queryClient.setQueryData(AUTH_QUERY_KEY, session);
      notify({
        type: "success",
        header: `Account created for ${session.user.username}`,
        content: `Saved ${session.user.email} in SQLite and signed you in.`,
      });
      router.replace("/hosted-zones");
    },
  });

  const logoutMutation = useMutation<void, ApiClientError, void>({
    mutationFn: logoutSession,
    onError: () => {
      notify({
        type: "error",
        header: "Could not sign out",
        content: "Your session may still be active. Check your connection and try again.",
      });
    },
    onSuccess: () => {
      clearPrivateState();
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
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

  const register = useCallback(
    (payload: RegisterPayload) => registerMutation.mutateAsync(payload),
    [registerMutation]
  );

  const logout = useCallback(
    async () => {
      await logoutMutation.mutateAsync().catch(() => undefined);
    },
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
      isRegistering: registerMutation.isPending,
      isLoggingOut: logoutMutation.isPending,
      login,
      register,
      logout,
    }),
    [
      sessionData,
      sessionQuery.isLoading,
      loginMutation.isPending,
      registerMutation.isPending,
      logoutMutation.isPending,
      login,
      register,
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
