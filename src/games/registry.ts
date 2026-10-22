import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ChapterSlug } from "@/content/types";
import type { LevelProps } from "./engine/types";

/**
 * Levels are registered here as they are ported (Tasks 10-16), each lazily:
 *   "vuong-quoc-mau:1": dynamic(() => import("./chapter1/Level1")),
 * Unregistered levels resolve to `null` and the level page shows a placeholder.
 */
const LEVELS: Partial<Record<string, ComponentType<LevelProps>>> = {
  "vuong-quoc-mau:1": dynamic(() => import("./vuong-quoc-mau/DecodeCellsLevel")),
  "vuong-quoc-mau:2": dynamic(() => import("./vuong-quoc-mau/MatchFunctionsLevel")),
  "vuong-quoc-mau:3": dynamic(() => import("./vuong-quoc-mau/RepairVesselLevel")),
  "phao-dai-mien-dich:1": dynamic(() => import("./phao-dai-mien-dich/IntrusionLevel")),
  "phao-dai-mien-dich:2": dynamic(() => import("./phao-dai-mien-dich/DispatchLevel")),
  "phao-dai-mien-dich:3": dynamic(() => import("./phao-dai-mien-dich/AntigenLevel")),
  "phao-dai-mien-dich:4": dynamic(() => import("./phao-dai-mien-dich/MemoryLevel")),
  "phao-dai-mien-dich:5": dynamic(() => import("./phao-dai-mien-dich/VaccineLevel")),
  "me-cung-trai-tim:1": dynamic(() => import("./me-cung-trai-tim/HeartLevel")),
  "me-cung-trai-tim:2": dynamic(() => import("./me-cung-trai-tim/RouteLevel")),
  "me-cung-trai-tim:3": dynamic(() => import("./me-cung-trai-tim/RescueLevel")),
};

export function getLevelComponent(
  slug: ChapterSlug,
  level: number,
): ComponentType<LevelProps> | null {
  return LEVELS[`${slug}:${level}`] ?? null;
}
