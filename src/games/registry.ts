import type { ComponentType } from "react";
import type { ChapterSlug } from "@/content/types";
import type { LevelProps } from "./engine/types";

/**
 * Levels are registered here as they are ported (Tasks 10-16), each lazily:
 *   "vuong-quoc-mau:1": dynamic(() => import("./chapter1/Level1")),
 * Unregistered levels resolve to `null` and the level page shows a placeholder.
 */
const LEVELS: Partial<Record<string, ComponentType<LevelProps>>> = {};

export function getLevelComponent(
  slug: ChapterSlug,
  level: number,
): ComponentType<LevelProps> | null {
  return LEVELS[`${slug}:${level}`] ?? null;
}
