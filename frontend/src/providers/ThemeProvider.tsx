"use client";

import { applyDensity, applyMode, Density, Mode } from "@cloudscape-design/global-styles";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { ThemeMode } from "@/types/auth";

export type ThemePreference = "light" | "dark" | "system";

interface ThemeContextValue {
  themeMode: ThemeMode;
  themePreference: ThemePreference;
  setThemeMode: (mode: ThemeMode) => void;
  setThemePreference: (pref: ThemePreference) => void;
  toggleThemeMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = "r53_theme_mode";
const THEME_CHANGE_EVENT = "r53-theme-change";

function subscribeTheme(callback: () => void): () => void {
  const mql = window.matchMedia("(prefers-color-scheme: dark)");
  mql.addEventListener("change", callback);
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    mql.removeEventListener("change", callback);
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

function getPreferenceSnapshot(): ThemePreference {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === "dark" || raw === "light" || raw === "system") {
    return raw;
  }
  return "light";
}

function getResolvedSnapshot(): ThemeMode {
  const pref = getPreferenceSnapshot();
  if (pref === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return pref;
}

function getServerPreferenceSnapshot(): ThemePreference {
  return "light";
}

function getServerResolvedSnapshot(): ThemeMode {
  return "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const themePreference = useSyncExternalStore(
    subscribeTheme,
    getPreferenceSnapshot,
    getServerPreferenceSnapshot
  );
  const themeMode = useSyncExternalStore(
    subscribeTheme,
    getResolvedSnapshot,
    getServerResolvedSnapshot
  );

  useEffect(() => {
    applyMode(themeMode === "dark" ? Mode.Dark : Mode.Light);
    applyDensity(Density.Compact);
  }, [themeMode]);

  const setThemePreference = useCallback((pref: ThemePreference) => {
    window.localStorage.setItem(STORAGE_KEY, pref);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      setThemePreference(mode);
    },
    [setThemePreference]
  );

  const toggleThemeMode = useCallback(() => {
    setThemePreference(themeMode === "dark" ? "light" : "dark");
  }, [setThemePreference, themeMode]);

  const value = useMemo(
    () => ({
      themeMode,
      themePreference,
      setThemeMode,
      setThemePreference,
      toggleThemeMode,
    }),
    [themeMode, themePreference, setThemeMode, setThemePreference, toggleThemeMode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useThemeMode(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemeMode must be used within ThemeProvider");
  }
  return ctx;
}
