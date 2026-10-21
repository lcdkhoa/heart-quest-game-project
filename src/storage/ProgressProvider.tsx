"use client";

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import ModernAlert from "@/components/ModernAlert";
import { createDefaultRepository } from "./LocalStorageProgressRepository";
import type { ProgressRepository } from "./ProgressRepository";
import {
  createProgressStore,
  LOADING,
  type ProgressAction,
  type ProgressStore,
  type StoreState,
} from "./progressStore";

const StoreContext = createContext<ProgressStore | null>(null);

function useStore(): ProgressStore {
  const store = useContext(StoreContext);
  if (store === null) throw new Error("ProgressProvider is missing");
  return store;
}

export function ProgressProvider({
  repo,
  children,
}: {
  repo?: ProgressRepository;
  children: ReactNode;
}) {
  const [store] = useState(() => createProgressStore(repo ?? createDefaultRepository()));
  return (
    <StoreContext.Provider value={store}>
      <PersistenceBanner />
      {children}
    </StoreContext.Provider>
  );
}

function PersistenceBanner() {
  const state = useProgress();
  if (state.status !== "ready" || state.persistent) return null;
  return (
    <div className="no-print">
      <ModernAlert severity="warning">Tiến độ sẽ không được lưu trên thiết bị này.</ModernAlert>
    </div>
  );
}

export function useProgress(): StoreState {
  const store = useStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => LOADING);
}

export function useProgressDispatch(): (a: ProgressAction) => Promise<void> {
  return useStore().dispatch;
}
