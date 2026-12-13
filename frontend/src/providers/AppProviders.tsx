"use client";

import type { ReactNode } from "react";
import { AuthProvider, useAuthContext } from "@/providers/AuthProvider";
import { HostedZonesTableStateProvider } from "@/providers/HostedZonesTableStateProvider";
import { NotificationProvider } from "@/providers/NotificationProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";

function AccountState({ children }: { children: ReactNode }) {
  const { user } = useAuthContext();
  return (
    <HostedZonesTableStateProvider key={user?.id}>
      {children}
    </HostedZonesTableStateProvider>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <ThemeProvider>
        <NotificationProvider>
          <AuthProvider>
            <AccountState>{children}</AccountState>
          </AuthProvider>
        </NotificationProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
