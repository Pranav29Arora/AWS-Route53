"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/providers/AuthProvider";
import { HostedZonesTableStateProvider } from "@/providers/HostedZonesTableStateProvider";
import { NotificationProvider } from "@/providers/NotificationProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <ThemeProvider>
        <NotificationProvider>
          <AuthProvider>
            <HostedZonesTableStateProvider>
              {children}
            </HostedZonesTableStateProvider>
          </AuthProvider>
        </NotificationProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
