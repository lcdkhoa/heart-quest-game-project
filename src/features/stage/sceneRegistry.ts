import type { SceneId } from "./stageRoutes";

// One entry per quest-stage scene (docs/specs/2026-10-23-quest-stage-design.md §4.1, §5).
// Swapping temporary art for painted art touches only this file and `public/images/scenes/`:
// drop the `tam/` path, delete `tempBlur`, add `mobile` when a 9:16 version exists, and
// re-measure `--lh-scene-sky-<id>` (src/styles/semantic.ts) from the top pixel row.

export interface SceneImage {
  src: string;
  width: number;
  height: number;
}

export interface SceneDef {
  desktop: SceneImage;
  /** Portrait (9:16) art for phones. Missing = phones use `desktop` with `object-fit: cover`. */
  mobile?: SceneImage;
  /** Colour shown before the image loads (the top edge of the art). */
  sky: string;
  /** Temporary art: blurred on the image layer and covered by the denser `moment-temp` veil (O9, O14). */
  tempBlur?: boolean;
  /** `object-position` of the image (one value for both sources); default keeps the bottom edge. */
  objectPosition?: string;
}

export const DEFAULT_OBJECT_POSITION = "50% 100%";

export const SCENES: Record<SceneId, SceneDef> = {
  // S1 to S3: landscape art only. objectPosition keeps the landmark in view when phones crop to portrait.
  "vuong-quoc-mau": {
    desktop: { src: "/images/scenes/vuong-quoc-mau-ngang.webp", width: 1672, height: 941 },
    sky: "var(--lh-scene-sky-vuong-quoc-mau)",
    objectPosition: "15% 60%",
  },
  "phao-dai-mien-dich": {
    desktop: { src: "/images/scenes/phao-dai-mien-dich-ngang.webp", width: 1671, height: 941 },
    sky: "var(--lh-scene-sky-phao-dai-mien-dich)",
    objectPosition: "82% 55%",
  },
  // Known issue: the red cells on the stream are painted as rings (spec §5); the user will send a replacement.
  "me-cung-trai-tim": {
    desktop: { src: "/images/scenes/me-cung-trai-tim-ngang.webp", width: 1671, height: 941 },
    sky: "var(--lh-scene-sky-me-cung-trai-tim)",
    objectPosition: "20% 50%",
  },
  "cua-ai-cuoi": {
    desktop: { src: "/images/scenes/cua-ai-cuoi-ngang.webp", width: 1671, height: 941 },
    sky: "var(--lh-scene-sky-cua-ai-cuoi)",
    objectPosition: "50% 60%",
  },
  // S5 and S6: temporary art (O10), blurred until painted scenes arrive.
  "kho-bau": {
    desktop: { src: "/images/scenes/tam/kho-bau.webp", width: 640, height: 360 },
    sky: "var(--lh-scene-sky-kho-bau)",
    tempBlur: true,
  },
  "bien-huyet-tuong": {
    desktop: { src: "/images/scenes/tam/ban-do-ngang.webp", width: 1736, height: 906 },
    sky: "var(--lh-scene-sky-bien-huyet-tuong)",
    tempBlur: true,
  },
};

export const SCENE_IDS = Object.keys(SCENES) as SceneId[];
