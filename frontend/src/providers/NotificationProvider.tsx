"use client";

import type { FlashbarProps } from "@cloudscape-design/components/flashbar";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface NotificationInput {
  type?: FlashbarProps.Type;
  header: ReactNode;
  content?: ReactNode;
  dismissible?: boolean;
  action?: ReactNode;
  id?: string;
}

interface NotificationContextValue {
  notifications: FlashbarProps.MessageDefinition[];
  notify: (input: NotificationInput) => string;
  dismissNotification: (id: string) => void;
  clearNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<
    FlashbarProps.MessageDefinition[]
  >([]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const notify = useCallback(
    (input: NotificationInput): string => {
      return (
        input.id ??
        `r53-notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      );
    },
    []
  );

  const value = useMemo(
    () => ({
      notifications,
      notify,
      dismissNotification,
      clearNotifications,
    }),
    [notifications, notify, dismissNotification, clearNotifications]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      "useNotifications must be used within NotificationProvider"
    );
  }
  return ctx;
}
