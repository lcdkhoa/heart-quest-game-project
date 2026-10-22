import { getChapter } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import { normalizeName } from "./player";
import { emptyProgress, type LevelResult, type Player, type Progress } from "./progress";
import { accrueStageTime } from "./stageClock";

// `now` is unused: setPlayer records no timestamp, but keeps the shared reducer signature.
export function setPlayer(p: Progress, input: Player, now: string): Progress {
  void now;
  const player: Player = { name: input.name, className: input.className };
  if (p.player === null || normalizeName(p.player.name) === normalizeName(input.name)) {
    return { ...p, player };
  }
  return { ...emptyProgress(), player };
}

export function markVideoWatched(p: Progress, slug: ChapterSlug, now: string): Progress {
  const ch = p.chapters[slug];
  if (ch.videoWatchedAt !== null) return p;
  return { ...p, chapters: { ...p.chapters, [slug]: { ...ch, videoWatchedAt: now } } };
}

export function recordLevel(
  p: Progress,
  slug: ChapterSlug,
  level: number,
  outcome: Omit<LevelResult, "completedAt" | "elapsedMs"> & { elapsedMs?: number },
  now: string,
  fromMs?: number,
): Progress {
  let currentP = p;
  if (fromMs !== undefined) {
    currentP = accrueStageTime(currentP, { kind: "level", chapter: slug, level }, fromMs, now);
  }

  const ch = currentP.chapters[slug];
  const existing = ch.levels[level];
  const isReplay = existing !== undefined;
  const keep = isReplay && outcome.raw <= existing.raw;

  let levels = ch.levels;
  let pendingMs = ch.pendingMs;

  if (!keep) {
    const elapsedMs = isReplay
      ? (existing.elapsedMs ?? 0)
      : (outcome.elapsedMs ?? ch.pendingMs?.[level] ?? 0);

    levels = {
      ...ch.levels,
      [level]: {
        ...outcome,
        completedAt: now,
        elapsedMs,
      },
    };

    if (!isReplay && ch.pendingMs?.[level] !== undefined) {
      const { [level]: _, ...rest } = ch.pendingMs;
      pendingMs = rest;
    }
  }

  const def = getChapter(slug);
  const allDone = def !== undefined && def.levels.every((l) => levels[l.index] !== undefined);
  const clearedAt = ch.clearedAt ?? (allDone ? now : null);

  if (keep && clearedAt === ch.clearedAt && currentP === p) return p;

  return {
    ...currentP,
    chapters: {
      ...currentP.chapters,
      [slug]: { ...ch, levels, clearedAt, pendingMs },
    },
  };
}

export function solveGate(p: Progress, now: string, fromMs?: number): Progress {
  let currentP = p;
  if (fromMs !== undefined) {
    currentP = accrueStageTime(currentP, { kind: "gate" }, fromMs, now);
  }
  if (currentP.gateSolvedAt !== null) return currentP === p ? p : currentP;

  return {
    ...currentP,
    gateSolvedAt: now,
    gateElapsedMs: currentP.gatePendingMs,
    gatePendingMs: 0,
  };
}

export function issueCertificate(p: Progress, now: string): Progress {
  return p.certificateIssuedAt !== null ? p : { ...p, certificateIssuedAt: now };
}
