"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TICK_MS = 100;

interface CountdownOptions {
  running: boolean;
  onExpire(): void;
}

/**
 * Countdown measured with `performance.now()` (not tick counting) that pauses
 * while the tab is hidden (spec Q11). `onExpire` fires once per run; `reset()`
 * rewinds to `seconds` and re-arms it.
 */
export function useCountdown(
  seconds: number,
  { running, onExpire }: CountdownOptions,
): { remaining: number; reset(): void } {
  const [remaining, setRemaining] = useState(seconds);
  const elapsed = useRef(0); // ms
  const last = useRef<number | null>(null); // null = paused
  const expired = useRef(false);
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  });

  const accrue = useCallback(() => {
    const now = performance.now();
    if (last.current !== null) elapsed.current += now - last.current;
    last.current = document.hidden ? null : now;
  }, []);

  useEffect(() => {
    if (!running) return;
    last.current = document.hidden ? null : performance.now();
    const tick = () => {
      if (expired.current) return;
      if (document.hidden) {
        accrue();
        return;
      }
      if (last.current === null) last.current = performance.now();
      else accrue();
      const left = Math.max(0, seconds - elapsed.current / 1000);
      setRemaining(left);
      if (left <= 0) {
        expired.current = true;
        expire.current();
      }
    };
    const onVisibility = () => {
      if (document.hidden) accrue();
      else last.current = performance.now();
    };
    const id = setInterval(tick, TICK_MS);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
      accrue(); // keep elapsed time when `running` flips off
      last.current = null;
    };
  }, [running, seconds, accrue]);

  const reset = useCallback(() => {
    elapsed.current = 0;
    expired.current = false;
    last.current = document.hidden ? null : performance.now();
    setRemaining(seconds);
  }, [seconds]);

  return { remaining, reset };
}
