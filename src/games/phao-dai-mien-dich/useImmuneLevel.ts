"use client";

import { useCallback, useRef, useState } from "react";
import type { LevelOutcome } from "@/games/engine/types";
import { immuneLevelScore } from "./scoring";

const MAX = 100;
const INITIAL = { errors: 0, hints: 0, done: false } as const;

interface Snapshot {
  errors: number;
  hints: number;
  done: boolean;
}

export interface ImmuneLevel extends Snapshot {
  addError(): void;
  /** Baseline: a hint also counts as an error (g2:33); spec Q6 records it as a hint too. */
  takeHint(): void;
  /** Outcome the first time, `null` afterwards (guards double completion). */
  finish(): LevelOutcome | null;
}

/** Error/hint bookkeeping for chapter-2 levels; the score is derived from errors at finish. */
export function useImmuneLevel(): ImmuneLevel {
  const live = useRef<Snapshot>(INITIAL);
  const [view, setView] = useState<Snapshot>(INITIAL);
  const commit = useCallback((next: Snapshot) => {
    live.current = next;
    setView(next);
  }, []);

  const addError = useCallback(
    () => commit({ ...live.current, errors: live.current.errors + 1 }),
    [commit],
  );
  const takeHint = useCallback(
    () =>
      commit({
        ...live.current,
        errors: live.current.errors + 1,
        hints: live.current.hints + 1,
      }),
    [commit],
  );
  const finish = useCallback((): LevelOutcome | null => {
    const c = live.current;
    if (c.done) return null;
    commit({ ...c, done: true });
    return { raw: immuneLevelScore(c.errors), max: MAX, errors: c.errors, hints: c.hints };
  }, [commit]);

  return { ...view, addError, takeHint, finish };
}
