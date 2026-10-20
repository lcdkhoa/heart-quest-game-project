import { CHAPTERS, getChapter } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import type { Progress } from "./progress";

export type AppRoute =
  | { kind: "welcome" }
  | { kind: "map" }
  | { kind: "video" | "brief" | "reward"; chapter: ChapterSlug }
  | { kind: "level"; chapter: ChapterSlug; level: number }
  | { kind: "gate" }
  | { kind: "treasure" }
  | { kind: "certificate" };

type Access = { ok: true } | { ok: false; redirect: string };

const OK: Access = { ok: true };
const deny = (redirect: string): Access => ({ ok: false, redirect });

export function firstUnpassedLevel(p: Progress, slug: ChapterSlug): number | null {
  const ch = getChapter(slug);
  const hit = ch?.levels.find((l) => p.chapters[slug].levels[l.index] === undefined);
  return hit ? hit.index : null;
}

export function isChapterUnlocked(p: Progress, slug: ChapterSlug): boolean {
  const ch = getChapter(slug);
  if (!ch) return false;
  if (ch.order === 1) return true;
  const prev = CHAPTERS.find((c) => c.order === ch.order - 1);
  return prev !== undefined && p.chapters[prev.slug].clearedAt !== null;
}

export function canAccess(p: Progress, r: AppRoute): Access {
  if (r.kind === "welcome") return p.player ? deny("/ban-do") : OK;
  if (p.player === null) return deny("/");

  switch (r.kind) {
    case "map":
      return OK;
    case "video":
      return isChapterUnlocked(p, r.chapter) ? OK : deny("/ban-do");
    case "brief":
      if (!isChapterUnlocked(p, r.chapter)) return deny("/ban-do");
      return p.chapters[r.chapter].videoWatchedAt ? OK : deny(`/${r.chapter}`);
    case "level": {
      if (!isChapterUnlocked(p, r.chapter)) return deny("/ban-do");
      const ch = p.chapters[r.chapter];
      if (!ch.videoWatchedAt) return deny(`/${r.chapter}`);
      for (let i = 1; i < r.level; i++) {
        if (ch.levels[i] === undefined) return deny(`/${r.chapter}/nhiem-vu-${i}`);
      }
      return OK;
    }
    case "reward": {
      if (p.chapters[r.chapter].clearedAt !== null) return OK;
      return deny(`/${r.chapter}/nhiem-vu-${firstUnpassedLevel(p, r.chapter) ?? 1}`);
    }
    case "gate":
      return CHAPTERS.every((c) => p.chapters[c.slug].clearedAt !== null) ? OK : deny("/ban-do");
    case "treasure":
      return p.gateSolvedAt ? OK : deny("/cua-ai-cuoi");
    case "certificate":
      if (p.certificateIssuedAt) return OK;
      return deny(p.gateSolvedAt ? "/kho-bau" : "/ban-do");
  }
}
