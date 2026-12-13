"use client";

import type { CollectionPreferencesProps } from "@cloudscape-design/components/collection-preferences";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { HostedZoneSortField } from "@/services/hostedZonesApi";
import type { ZoneType } from "@/types/hostedZone";

export interface HostedZonesTableState {
  search: string;
  zoneType: ZoneType | "";
  sortBy: HostedZoneSortField;
  sortDescending: boolean;
  page: number;
  pageSize: number;
  wrapLines: boolean;
  stripedRows: boolean;
  contentDisplay: ReadonlyArray<CollectionPreferencesProps.ContentDisplayItem>;
}

interface HostedZonesTableStateContextValue {
  state: HostedZonesTableState;
  setSearch: (search: string) => void;
  setZoneType: (zoneType: ZoneType | "") => void;
  setSorting: (sortBy: HostedZoneSortField, sortDescending: boolean) => void;
  setPage: (page: number) => void;
  setPreferences: (prefs: {
    pageSize: number;
    wrapLines: boolean;
    stripedRows: boolean;
    contentDisplay: ReadonlyArray<CollectionPreferencesProps.ContentDisplayItem>;
  }) => void;
  resetFilters: () => void;
}

const DEFAULT_CONTENT_DISPLAY: ReadonlyArray<CollectionPreferencesProps.ContentDisplayItem> =
  [
    { id: "name", visible: true },
    { id: "tier", visible: true },
    { id: "zone_type", visible: true },
    { id: "created_by", visible: true },
    { id: "record_count", visible: true },
    { id: "description", visible: true },
    { id: "id", visible: true },
    { id: "created_at", visible: false },
  ];

const INITIAL_STATE: HostedZonesTableState = {
  search: "",
  zoneType: "",
  sortBy: "name",
  sortDescending: false,
  page: 1,
  pageSize: 30,
  wrapLines: false,
  stripedRows: false,
  contentDisplay: DEFAULT_CONTENT_DISPLAY,
};

const HostedZonesTableStateContext = createContext<
  HostedZonesTableStateContextValue | undefined
>(undefined);

export function HostedZonesTableStateProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, setState] = useState<HostedZonesTableState>(INITIAL_STATE);

  const setSearch = useCallback((search: string) => {
    setState((prev) => ({ ...prev, search, page: 1 }));
  }, []);

  const setZoneType = useCallback((zoneType: ZoneType | "") => {
    setState((prev) => ({ ...prev, zoneType, page: 1 }));
  }, []);

  const setSorting = useCallback(
    (sortBy: HostedZoneSortField, sortDescending: boolean) => {
      setState((prev) => ({ ...prev, sortBy, sortDescending, page: 1 }));
    },
    []
  );

  const setPage = useCallback((page: number) => {
    setState((prev) => ({ ...prev, page }));
  }, []);

  const setPreferences = useCallback(
    (prefs: {
      pageSize: number;
      wrapLines: boolean;
      stripedRows: boolean;
      contentDisplay: ReadonlyArray<CollectionPreferencesProps.ContentDisplayItem>;
    }) => {
      setState((prev) => ({
        ...prev,
        pageSize: prefs.pageSize,
        wrapLines: prefs.wrapLines,
        stripedRows: prefs.stripedRows,
        contentDisplay: prefs.contentDisplay,
        page: 1,
      }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setState((prev) => ({
      ...prev,
      search: "",
      zoneType: "",
      page: 1,
    }));
  }, []);

  const value = useMemo(
    () => ({
      state,
      setSearch,
      setZoneType,
      setSorting,
      setPage,
      setPreferences,
      resetFilters,
    }),
    [
      state,
      setSearch,
      setZoneType,
      setSorting,
      setPage,
      setPreferences,
      resetFilters,
    ]
  );

  return (
    <HostedZonesTableStateContext.Provider value={value}>
      {children}
    </HostedZonesTableStateContext.Provider>
  );
}

export function useHostedZonesTableState() {
  const ctx = useContext(HostedZonesTableStateContext);
  if (!ctx) {
    throw new Error(
      "useHostedZonesTableState must be used within HostedZonesTableStateProvider"
    );
  }
  return ctx;
}
