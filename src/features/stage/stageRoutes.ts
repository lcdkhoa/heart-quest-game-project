import { getChapter, parseLevelSegment } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import type { AppRoute } from "@/domain/progression";

// Pathname -> { route, scene, tier, veil } for the quest stage
// (docs/specs/2026-10-23-quest-stage-design.md §4.1 and §4.3). Pure: no React, no storage.

export type SceneId = ChapterSlug | "cua-ai-cuoi" | "kho-bau" | "bien-huyet-tuong";
export type StageTier = "stage" | "focus" | "reading";
export type StageVeil = "moment" | "calm" | "none";

export interface StageInfo {
  /** Parsed route, or null for an unknown path. The guard decides access from this. */
  route: AppRoute | null;
  scene: SceneId | null;
  tier: StageTier;
  veil: StageVeil;
}

/** Level routes have their own guarded "Trở về bản đồ" (leave dialog); the HUD shortcut would bypass it. */
export const LEVEL_ROUTE = /^\/[^/]+\/nhiem-vu-\d+$/;

const NONE: StageInfo = { route: null, scene: null, tier: "reading", veil: "none" };

/** Drops query, hash and one trailing slash. */
function normalize(pathname: string): string {
  const path = pathname.split(/[?#]/, 1)[0] ?? "";
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

export function resolveStage(pathname: string | null | undefined): StageInfo {
  if (!pathname) return NONE;
  const path = normalize(pathname);

  switch (path) {
    case "/":
      return { route: { kind: "welcome" }, scene: null, tier: "reading", veil: "none" };
    case "/ban-do":
      return { route: { kind: "map" }, scene: "bien-huyet-tuong", tier: "stage", veil: "moment" };
    case "/cua-ai-cuoi":
      return { route: { kind: "gate" }, scene: "cua-ai-cuoi", tier: "stage", veil: "moment" };
    case "/kho-bau":
      return { route: { kind: "treasure" }, scene: "kho-bau", tier: "focus", veil: "moment" };
    case "/giay-chung-nhan":
      return { route: { kind: "certificate" }, scene: null, tier: "reading", veil: "none" };
  }

  const parts = path.split("/").filter(Boolean);
  if (parts.length < 1 || parts.length > 2) return NONE;
  const chapter = getChapter(parts[0]);
  if (!chapter) return NONE;
  const scene = chapter.slug;

  if (parts.length === 1) {
    return { route: { kind: "video", chapter: scene }, scene, tier: "focus", veil: "moment" };
  }
  const seg = parts[1];
  if (seg === "nhiem-vu") {
    return { route: { kind: "brief", chapter: scene }, scene, tier: "focus", veil: "moment" };
  }
  if (seg === "phan-thuong") {
    return { route: { kind: "reward", chapter: scene }, scene, tier: "focus", veil: "moment" };
  }
  if (LEVEL_ROUTE.test(path)) {
    const level = parseLevelSegment(seg, chapter);
    if (level !== null) {
      return {
        route: { kind: "level", chapter: scene, level },
        scene,
        tier: "focus",
        veil: "calm",
      };
    }
  }
  return NONE;
}
