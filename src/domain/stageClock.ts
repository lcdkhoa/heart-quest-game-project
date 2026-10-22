import type { ChapterSlug } from "@/content/types";
import type { Progress } from "./progress";

export type StageKey = { kind: "level"; chapter: ChapterSlug; level: number } | { kind: "gate" };

export function isStageLocked(p: Progress, stage: StageKey): boolean {
  if (stage.kind === "gate") {
    return p.gateSolvedAt !== null;
  }
  return p.chapters[stage.chapter]?.levels[stage.level] !== undefined;
}

export function accrueStageTime(
  p: Progress,
  stage: StageKey,
  fromMs: number,
  now: string,
): Progress {
  const to = Date.parse(now);
  let start = Math.max(fromMs, p.clockCoveredUntil);

  // O12: If clock was set into the future then moved back:
  if (p.clockCoveredUntil > to) {
    start = fromMs;
  }

  if (isStageLocked(p, stage) || to <= start) {
    return p;
  }

  const delta = to - start;
  const clockCoveredUntil = to;

  if (stage.kind === "gate") {
    return {
      ...p,
      gatePendingMs: p.gatePendingMs + delta,
      clockCoveredUntil,
    };
  }

  const ch = p.chapters[stage.chapter];
  const prevPending = ch.pendingMs?.[stage.level] ?? 0;
  return {
    ...p,
    clockCoveredUntil,
    chapters: {
      ...p.chapters,
      [stage.chapter]: {
        ...ch,
        pendingMs: {
          ...ch.pendingMs,
          [stage.level]: prevPending + delta,
        },
      },
    },
  };
}

export function chapterElapsedMs(p: Progress, slug: ChapterSlug): number {
  const ch = p.chapters[slug];
  if (!ch) return 0;
  let total = 0;
  for (const l of Object.values(ch.levels)) {
    if (l?.elapsedMs) total += l.elapsedMs;
  }
  if (ch.pendingMs) {
    for (const ms of Object.values(ch.pendingMs)) {
      if (ms) total += ms;
    }
  }
  return total;
}

export function gateElapsedTotalMs(p: Progress): number {
  return p.gateElapsedMs + p.gatePendingMs;
}

export function totalElapsedMs(
  p: Progress,
  live?: { stage: StageKey; sliceFrom: number } | null,
  nowMs?: number,
): number {
  let total = 0;
  for (const slug of Object.keys(p.chapters) as ChapterSlug[]) {
    total += chapterElapsedMs(p, slug);
  }
  total += gateElapsedTotalMs(p);

  if (live && nowMs !== undefined && !isStageLocked(p, live.stage)) {
    const to = nowMs;
    let start = Math.max(live.sliceFrom, p.clockCoveredUntil);
    if (p.clockCoveredUntil > to) {
      start = live.sliceFrom;
    }
    if (to > start) {
      total += to - start;
    }
  }

  return total;
}

export function formatClock(ms: number): string {
  const totalSec = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatHms(ms: number): string {
  const totalSec = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
