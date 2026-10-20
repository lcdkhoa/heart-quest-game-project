import { CHAPTERS, chapterMax, getChapter } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import type { Progress } from "./progress";

function sumLevels(p: Progress, slug: ChapterSlug, key: "raw" | "errors" | "hints"): number {
  return Object.values(p.chapters[slug].levels).reduce((s, l) => s + (l?.[key] ?? 0), 0);
}

export const chapterRaw = (p: Progress, slug: ChapterSlug): number => sumLevels(p, slug, "raw");
export const chapterErrors = (p: Progress, slug: ChapterSlug): number =>
  sumLevels(p, slug, "errors");
export const chapterHints = (p: Progress, slug: ChapterSlug): number => sumLevels(p, slug, "hints");

export function chapterScore(p: Progress, slug: ChapterSlug): number {
  const ch = getChapter(slug);
  if (!ch || p.chapters[slug].clearedAt === null) return 0;
  const pct = Math.round((chapterRaw(p, slug) / chapterMax(ch)) * 100);
  return Math.min(100, Math.max(0, pct));
}

export function totalScore(p: Progress): number {
  return CHAPTERS.reduce((s, c) => s + chapterScore(p, c.slug), 0);
}

export function clearedCount(p: Progress): number {
  return CHAPTERS.filter((c) => p.chapters[c.slug].clearedAt !== null).length;
}

export function rankFor(total: number): string {
  if (total >= 270) return "Huyền thoại Sự sống";
  if (total >= 210) return "Chuyên gia Sự sống";
  return "Nhà thám hiểm Sự sống";
}
