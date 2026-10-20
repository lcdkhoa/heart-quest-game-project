import { getChapter } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import { normalizeName } from "./player";
import { emptyProgress, type LevelResult, type Player, type Progress } from "./progress";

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
  outcome: Omit<LevelResult, "completedAt">,
  now: string,
): Progress {
  const ch = p.chapters[slug];
  const existing = ch.levels[level];
  const keep = existing !== undefined && outcome.raw <= existing.raw;
  const levels = keep ? ch.levels : { ...ch.levels, [level]: { ...outcome, completedAt: now } };
  const def = getChapter(slug);
  const allDone = def !== undefined && def.levels.every((l) => levels[l.index] !== undefined);
  const clearedAt = ch.clearedAt ?? (allDone ? now : null);
  if (keep && clearedAt === ch.clearedAt) return p;
  return { ...p, chapters: { ...p.chapters, [slug]: { ...ch, levels, clearedAt } } };
}

export function solveGate(p: Progress, now: string): Progress {
  return p.gateSolvedAt !== null ? p : { ...p, gateSolvedAt: now };
}

export function issueCertificate(p: Progress, now: string): Progress {
  return p.certificateIssuedAt !== null ? p : { ...p, certificateIssuedAt: now };
}
