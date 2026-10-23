import type { SceneId } from "./stageRoutes";

// One entry per quest-stage scene (docs/specs/2026-10-23-quest-stage-design.md §4.1, §5).
// Swapping art touches only this file and `public/images/scenes/`: point `desktop`/`mobile` at the
// new file and re-measure `--lh-scene-sky-<id>` (src/styles/semantic.ts) from the top pixel row.
// `tempBlur` is kept as a capability for future placeholder art; no scene uses it now.

export interface SceneImage {
  src: string;
  width: number;
  height: number;
}

export interface SceneDef {
  desktop: SceneImage;
  /** Portrait (9:16) art for phones (max-width 700px). Missing = phones use `desktop` with `object-fit: cover`. */
  mobile?: SceneImage;
  /** Colour shown before the image loads (the top edge of the art). */
  sky: string;
  /** Temporary art: blurred on the image layer and covered by the denser `moment-temp` veil (O9, O14). */
  tempBlur?: boolean;
  /** `object-position` of the landscape image; default keeps the bottom edge. */
  objectPosition?: string;
  /** `object-position` of the portrait image on phones; default `DEFAULT_MOBILE_OBJECT_POSITION`. */
  mobileObjectPosition?: string;
}

export const DEFAULT_OBJECT_POSITION = "50% 100%";
/**
 * Measured on the shared temporary portrait `vuong-quoc-mau-doc.webp`: its castle sits at 45 to 60%
 * from the top, centred. Re-measure per scene when the real portraits arrive.
 */
export const DEFAULT_MOBILE_OBJECT_POSITION = "50% 70%";

// One temporary portrait (940x1672) serves every scene on phones until per-scene portraits arrive.
const SHARED_PORTRAIT: SceneImage = {
  src: "/images/scenes/vuong-quoc-mau-doc.webp",
  width: 940,
  height: 1672,
};

const RAW_SCENES: Record<SceneId, SceneDef> = {
  // Landscape art per scene; phones all use the shared temporary portrait.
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
  "kho-bau": {
    desktop: { src: "/images/scenes/kho-bau-ngang.webp", width: 1672, height: 941 },
    sky: "var(--lh-scene-sky-kho-bau)",
  },
  "bien-huyet-tuong": {
    desktop: { src: "/images/scenes/bien-huyet-tuong-ngang.webp", width: 1671, height: 941 },
    sky: "var(--lh-scene-sky-bien-huyet-tuong)",
  },
};

export const SCENES = Object.fromEntries(
  Object.entries(RAW_SCENES).map(([id, def]) => [
    id,
    { ...def, mobile: def.mobile ?? SHARED_PORTRAIT },
  ]),
) as Record<SceneId, SceneDef & { mobile: SceneImage }>;

export const SCENE_IDS = Object.keys(SCENES) as SceneId[];
