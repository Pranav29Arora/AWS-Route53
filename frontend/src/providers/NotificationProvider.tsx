"use client";

import type { FlashbarProps } from "@cloudscape-design/components/flashbar";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  durationMs?: number;
}

interface NotificationContextValue {
  notifications: FlashbarProps.MessageDefinition[];
  notify: (input: NotificationInput) => string;
  dismissNotification: (id: string) => void;
  clearNotifications: () => void;
}

const DEFAULT_AUTO_DISMISS_MS = 5000;

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<
    FlashbarProps.MessageDefinition[]
  >([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const dismissNotification = useCallback((id: string) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();
    setNotifications([]);
  }, []);

  const notify = useCallback(
    (input: NotificationInput): string => {
      const id = input.id ?? crypto.randomUUID();
      const existingTimer = timersRef.current.get(id);
      if (existingTimer) {
        clearTimeout(existingTimer);
        timersRef.current.delete(id);
      }

      const { durationMs = DEFAULT_AUTO_DISMISS_MS, ...flashInput } = input;
      const message: FlashbarProps.MessageDefinition = {
        ...flashInput,
        id,
        dismissible: input.dismissible ?? true,
        dismissLabel: "Dismiss notification",
        onDismiss: () => dismissNotification(id),
      };

      setNotifications((prev) =>
        [message, ...prev.filter((item) => item.id !== id)].slice(0, 5)
      );

      if (durationMs > 0) {
        const timer = setTimeout(() => {
          dismissNotification(id);
        }, durationMs);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [dismissNotification]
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
