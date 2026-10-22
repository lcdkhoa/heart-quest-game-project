"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { normalizeName } from "@/domain/player";
import type { StageKey } from "@/domain/stageClock";
import { useProgress } from "@/storage/ProgressProvider";

export interface LiveStage {
  stage: StageKey;
  sliceFrom: number;
}

export interface StageClockContextValue {
  live: LiveStage | null;
  setLive: (live: LiveStage | null) => void;
  updateSliceFrom: (sliceFrom: number) => void;
}

export const StageClockContext = createContext<StageClockContextValue | null>(null);

export function StageClockProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<LiveStage | null>(null);
  const state = useProgress();
  const playerName = state.status === "ready" ? (state.progress?.player?.name ?? "") : "";
  const normalizedName = normalizeName(playerName);

  // AC-A13: Reset sliceFrom if player name changes so time isn't credited to new player profile.
  // Using React's "adjusting state during render" pattern instead of effect to avoid cascading renders.
  const [prevNormalizedName, setPrevNormalizedName] = useState(normalizedName);
  if (normalizedName !== prevNormalizedName) {
    setPrevNormalizedName(normalizedName);
    if (live !== null) {
      setLive((prev) => (prev ? { ...prev, sliceFrom: Date.now() } : null));
    }
  }

  const value = useMemo(
    () => ({
      live,
      setLive,
      updateSliceFrom: (sliceFrom: number) => {
        setLive((prev) => (prev ? { ...prev, sliceFrom } : null));
      },
    }),
    [live],
  );

  return <StageClockContext.Provider value={value}>{children}</StageClockContext.Provider>;
}

export function useStageClock() {
  return useContext(StageClockContext);
}
