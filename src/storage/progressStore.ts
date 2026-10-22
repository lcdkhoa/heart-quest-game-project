import type { ChapterSlug } from "@/content/types";
import { normalizeName } from "@/domain/player";
import { emptyProgress, type LevelResult, type Player, type Progress } from "@/domain/progress";
import {
  issueCertificate,
  markVideoWatched,
  recordLevel,
  setPlayer,
  solveGate,
} from "@/domain/progressActions";
import { accrueStageTime, type StageKey } from "@/domain/stageClock";
import { STORAGE_KEY, type ProgressRepository } from "./ProgressRepository";

export type StoreState =
  { status: "loading" } | { status: "ready"; progress: Progress; persistent: boolean };

export type ProgressAction =
  | { type: "setPlayer"; player: Player }
  | { type: "markVideoWatched"; chapter: ChapterSlug }
  | {
      type: "recordLevel";
      chapter: ChapterSlug;
      level: number;
      outcome: Omit<LevelResult, "completedAt" | "elapsedMs"> & { elapsedMs?: number };
      fromMs?: number;
    }
  | { type: "solveGate"; fromMs?: number }
  | { type: "issueCertificate" }
  | { type: "reset" }
  | { type: "accrueStageTime"; stage: StageKey; fromMs: number; player: string };

/** Shared constant so the server snapshot keeps one reference. */
export const LOADING: StoreState = { status: "loading" };

function reduce(p: Progress, a: ProgressAction, now: string): Progress {
  switch (a.type) {
    case "setPlayer":
      return setPlayer(p, a.player, now);
    case "markVideoWatched":
      return markVideoWatched(p, a.chapter, now);
    case "recordLevel":
      return recordLevel(p, a.chapter, a.level, a.outcome, now, a.fromMs);
    case "solveGate":
      return solveGate(p, now, a.fromMs);
    case "issueCertificate":
      return issueCertificate(p, now);
    case "reset":
      return emptyProgress();
    case "accrueStageTime":
      if (normalizeName(p.player?.name ?? "") !== a.player) {
        return p;
      }
      return accrueStageTime(p, a.stage, a.fromMs, now);
  }
}

export function createProgressStore(
  repo: ProgressRepository,
  clock: () => string = () => new Date().toISOString(),
) {
  let state: StoreState = LOADING;
  const listeners = new Set<() => void>();
  let writes: Promise<void> = Promise.resolve();
  let rev = 0;

  function setReady(progress: Progress) {
    state = { status: "ready", progress, persistent: repo.persistent };
    listeners.forEach((l) => l());
  }

  const initial = repo
    .load()
    .catch(() => null)
    .then((loaded) => {
      if (state.status === "loading") setReady(loaded ?? emptyProgress());
    });

  async function reload() {
    const startedAt = rev;
    const loaded = await repo.load().catch(() => null);
    if (rev !== startedAt) return; // a local dispatch won the race
    setReady(loaded ?? emptyProgress());
  }

  function onStorage(e: StorageEvent) {
    if (e.key === null || e.key === STORAGE_KEY) void reload();
  }

  return {
    subscribe(cb: () => void): () => void {
      listeners.add(cb);
      if (listeners.size === 1 && typeof window !== "undefined") {
        window.addEventListener("storage", onStorage);
      }
      return () => {
        listeners.delete(cb);
        if (listeners.size === 0 && typeof window !== "undefined") {
          window.removeEventListener("storage", onStorage);
        }
      };
    },
    getSnapshot(): StoreState {
      return state;
    },
    async dispatch(action: ProgressAction): Promise<void> {
      await initial;
      if (state.status !== "ready") return;
      const current = state.progress;
      const next = reduce(current, action, clock());
      if (next === current && action.type !== "reset") return;
      rev++;
      setReady(next);
      writes = writes.then(async () => {
        try {
          if (action.type === "reset") await repo.reset();
          else await repo.save(next);
        } catch {
          // a failing repo degrades to non-persistent below
        }
        if (state.status === "ready" && state.persistent !== repo.persistent) {
          setReady(state.progress);
        }
      });
      await writes;
    },
  };
}

export type ProgressStore = ReturnType<typeof createProgressStore>;
