"use client";

import { useCallback, useRef, useState } from "react";
import type { LevelOutcome } from "./types";

interface Snapshot {
  raw: number;
  errors: number;
  hints: number;
  done: boolean;
}

const INITIAL: Snapshot = { raw: 0, errors: 0, hints: 0, done: false };

export interface LevelSession {
  raw: number;
  errors: number;
  hints: number;
  done: boolean;
  award(n: number): void;
  /** Subtracts n; raw never goes below 0 within a level. */
  penalize(n: number): void;
  addError(): void;
  addHint(): void;
  /** Returns the outcome the first time, `null` afterwards. */
  complete(): LevelOutcome | null;
}

/**
 * Score bookkeeping for one level attempt. Values live in a ref so several calls
 * in the same event handler compose; state only triggers re-rendering.
 */
export function useLevelSession(max: number): LevelSession {
  // `live` mirrors `view` so several calls inside one event handler compose; `view` drives rendering.
  const live = useRef<Snapshot>(INITIAL);
  const [view, setView] = useState<Snapshot>(INITIAL);
  const commit = useCallback((next: Snapshot) => {
    live.current = next;
    setView(next);
  }, []);

  const award = useCallback(
    (n: number) => {
      const c = live.current;
      commit({ ...c, raw: Math.min(max, Math.max(0, c.raw + n)) });
    },
    [max, commit],
  );
  const penalize = useCallback((n: number) => award(-n), [award]);
  const addError = useCallback(
    () => commit({ ...live.current, errors: live.current.errors + 1 }),
    [commit],
  );
  const addHint = useCallback(
    () => commit({ ...live.current, hints: live.current.hints + 1 }),
    [commit],
  );
  const complete = useCallback((): LevelOutcome | null => {
    const c = live.current;
    if (c.done) return null;
    commit({ ...c, done: true });
    return { raw: c.raw, max, errors: c.errors, hints: c.hints };
  }, [max, commit]);

  return { ...view, award, penalize, addError, addHint, complete };
}
