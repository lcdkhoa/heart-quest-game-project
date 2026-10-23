// ─── Tier 2 — SEMANTIC tokens (single brand "Nhà Nhỏ") ───────────────────────
// Assigns MEANING to the tier-1 ramps: surfaces, text, actions, borders,
// feedback. Values are the hand-tuned, AA-verified scheme from littlehouse
// `src/brands/nha-nho.ts`. Also emits the `--lh-*` CSS variables (incl. the
// Heart Quest game accents) that theme.ts places on :root. Light-only.
//
// Components must read from here (via `theme.palette.*` or `var(--lh-*)`) —
// never from raw hex, never from tier-1 ramps directly.
// ─────────────────────────────────────────────────────────────────────────────

import { ramps } from "./brand.config";

const { primary, accent, premium, neutral, success, error, info } = ramps;

export interface SemanticColor {
  main: string;
  light: string;
  dark: string;
  contrastText: string;
}

export interface SemanticScheme {
  primary: SemanticColor;
  secondary: SemanticColor;
  success: SemanticColor;
  warning: SemanticColor;
  error: SemanticColor;
  info: SemanticColor;
  background: {
    default: string;
    paper: string;
    body: string;
    header: string;
    footer: string;
  };
  text: { primary: string; secondary: string; disabled: string };
  divider: string;
  action: { hover: string; selected: string; focus: string };
  table: { headerBg: string; headerText: string; rowBg: string };
}

export const semantic: SemanticScheme = {
  primary: {
    main: primary[600], // pine — 7.9:1 on white
    light: primary[400],
    dark: primary[700],
    contrastText: "#FFFFFF",
  },
  secondary: {
    // Son — celebration accent. Reserved for rare highlight moments, NOT error.
    main: accent[600], // 5.6:1 with white text
    light: accent[300],
    dark: accent[700],
    contrastText: "#FFFFFF",
  },
  success: {
    main: success[500], // leaf — 4.9:1 on white
    light: success[300],
    dark: success[700],
    contrastText: "#FFFFFF",
  },
  warning: {
    // Straw — also the premium tier identity color.
    main: premium[500], // 5.5:1 with dark text
    light: premium[300],
    dark: premium[700],
    contrastText: "#2E2410",
  },
  error: {
    main: error[500], // crimson — 5.7:1 on white
    light: error[300],
    dark: error[700],
    contrastText: "#FFFFFF",
  },
  info: {
    main: info[500], // lake — 5.6:1 on white
    light: info[300],
    dark: info[700],
    contrastText: "#FFFFFF",
  },
  background: {
    default: neutral[50], // linen page
    paper: neutral[0], // cards
    body: neutral[100], // subtle raised surface
    header: "rgba(250,247,242,0.80)", // glassy chrome
    footer: neutral[100],
  },
  text: {
    primary: "#24211B", // "gỗ mun" — warm near-black ink
    secondary: neutral[600], // 5.8:1 on white
    disabled: neutral[400],
  },
  divider: neutral[200],
  action: {
    hover: "rgba(31,92,67,0.06)",
    selected: "rgba(31,92,67,0.10)",
    focus: "rgba(31,92,67,0.18)",
  },
  table: {
    headerBg: primary[50],
    headerText: primary[800],
    rowBg: neutral[0],
  },
};

/** `r,g,b` triple tinting elevation shadows — forest-tinted. */
export const SHADOW_RGB_LIGHT = "28,36,28";

// ── `--lh-*` CSS variables ───────────────────────────────────────────────────
// Emitted on :root by theme.ts so plain CSS and non-MUI surfaces can consume
// semantic roles without importing the theme.

export function semanticCssVars(): Record<string, string> {
  const s = semantic;
  return {
    "--lh-surface-page": s.background.default,
    "--lh-surface-card": s.background.paper,
    "--lh-surface-raised": s.background.body,
    "--lh-text-primary": s.text.primary,
    "--lh-text-secondary": s.text.secondary,
    "--lh-text-disabled": s.text.disabled,
    "--lh-border-subtle": s.divider,
    "--lh-action-primary": s.primary.main,
    "--lh-action-primary-strong": s.primary.dark,
    "--lh-action-on-primary": s.primary.contrastText,
    "--lh-accent": s.secondary.main,
    "--lh-feedback-success": s.success.main,
    "--lh-feedback-warning": s.warning.main,
    "--lh-feedback-error": s.error.main,
    "--lh-feedback-info": s.info.main,
    // Game accents (Heart Quest): treasure/relic gold from the `premium` ramp,
    // blood red from the `accent` ramp.
    "--lh-relic-gold": premium[500],
    "--lh-blood-red": accent[600],
    // Blood components (Ch1) per teacher feedback & spec §4.1:
    "--lh-plasma": "#F5D76E", // teacher-specified straw
    "--lh-plasma-stroke": premium[700], // #82591D (straw-brown border for contrast)
    "--lh-rbc-core": accent[300], // #E68D6F (biconcave disc center)
    "--lh-wbc-stroke": neutral[600], // #6B6557 (white cell border)
    "--lh-wbc-nucleus": "#8E7CC3", // leukocyte nucleus
    "--lh-platelet": error[200], // #EAA7B3 (platelet pink, not yellow)
    "--lh-platelet-stroke": error[600], // #A62839
    // Chrome details consumed by theme.ts component overrides.
    "--lh-selection-bg": primary[100],
    "--lh-tooltip-bg": neutral[0],
    "--lh-tooltip-text": neutral[900],
    "--lh-tooltip-border": neutral[200],
    "--lh-shadow-rgb": SHADOW_RGB_LIGHT,
    // Race clock, video controls & chapter quest board (plan §2.2)
    "--lh-action-soft": primary[50],
    "--lh-action-soft-border": primary[200],
    "--lh-blood-soft": accent[50],
    "--lh-blood-ring": accent[200],
    "--lh-blood-shadow": accent[800],
    "--lh-blood-bright": accent[400],
    "--lh-blood-rgb": "185,62,34",
    "--lh-relic-gold-soft": premium[50],
    "--lh-relic-gold-text": premium[700],
    "--lh-quest-done": success[500],
    "--lh-quest-done-soft": success[50],
    // Small text on the soft fill: --lh-quest-done is 4.37:1 there (needs 4.5:1), success[700] is ~7.6:1.
    "--lh-quest-done-text": success[700],
    "--lh-quest-done-ring": success[200],
    "--lh-on-media": neutral[0],
    "--lh-on-media-eyebrow": accent[100],
    "--lh-on-media-chip-bg": "rgba(255,255,255,0.14)",
    "--lh-on-media-chip-border": "rgba(255,255,255,0.3)",
    "--lh-on-media-outline": "rgba(255,255,255,0.7)",
    "--lh-on-media-strong": "rgba(255,255,255,0.92)",
    "--lh-scrim-banner":
      "linear-gradient(90deg, rgba(17,56,40,0.92) 0%, rgba(17,56,40,0.65) 45%, rgba(17,56,40,0.05) 100%)",
    // Mobile: the title block spans the lower 60-70% of the banner, so the middle stops stay dense
    // enough for light text on the brightest part of the photo to reach 4.5:1 (it was 2.6:1 at 0.55).
    "--lh-scrim-banner-mobile":
      "linear-gradient(0deg, rgba(17,56,40,0.95) 0%, rgba(17,56,40,0.82) 65%, rgba(17,56,40,0.35) 100%)",
    "--lh-scrim-endcard":
      "radial-gradient(ellipse at center, rgba(17,56,40,0.55), rgba(17,56,40,0.88))",
    // Neutral overlays/hairlines.
    "--lh-overlay-faint": "rgba(0,0,0,0.01)",
    "--lh-overlay-soft": "rgba(0,0,0,0.02)",
    "--lh-track": "rgba(0,0,0,0.05)",
    "--lh-hairline": "rgba(0,0,0,0.05)",
    "--lh-hero-gradient": `linear-gradient(135deg, ${primary[50]} 0%, ${accent[50]} 100%)`,
    "--lh-media-gradient": `linear-gradient(135deg, ${primary[50]} 0%, ${primary[100]} 100%)`,
    "--lh-card-glass": neutral[0],
    // Welcome-page storybook scene (D-79): portrait sky matches the top of bg-mobile.webp;
    // title = white fill + red outline + dark-red drop; ribbon = straw banner; parchment form card.
    "--lh-scene-sky-portrait": "#44B6FD",
    "--lh-title-fill": "#FFFFFF",
    "--lh-title-stroke": accent[500],
    "--lh-title-drop": accent[700],
    "--lh-ribbon": premium[300],
    "--lh-ribbon-shadow": premium[600],
    "--lh-ribbon-text": premium[900],
    "--lh-parchment": "#FFFDF7",
    "--lh-parchment-edge": premium[200],
    "--lh-parchment-shadow": "rgba(130,89,29,0.28)",
    "--lh-hud-glass": "rgba(255,255,255,0.86)",
    // Quest stage (docs/specs/2026-10-23-quest-stage-design.md §3 O7-O19).
    // Veils lay linen (neutral[50] = 250,247,242) over the scene image so the page stays light:
    // `moment` = adventure screens, `moment-temp` = darker temporary images (O9), `calm` = levels (U4).
    "--lh-veil-moment": "rgba(250,247,242,0.18)",
    "--lh-veil-moment-temp": "rgba(250,247,242,0.45)",
    "--lh-veil-calm": "rgba(250,247,242,0.72)",
    // Top-edge colour of each scene image, shown before the image loads (spec §4.4, §5).
    // First four are measured from the painted art; kho-bau and bien-huyet-tuong come from the
    // temporary images and are re-measured when their painted scenes arrive (M3).
    "--lh-scene-sky-vuong-quoc-mau": "#69C2F9",
    "--lh-scene-sky-phao-dai-mien-dich": "#5DBDFA",
    "--lh-scene-sky-me-cung-trai-tim": "#70C5F4",
    "--lh-scene-sky-cua-ai-cuoi": "#9AD6F7",
    "--lh-scene-sky-kho-bau": "#5CBEF9",
    "--lh-scene-sky-bien-huyet-tuong": "#88D2F2",
    // Average colour of the map paintings, shown in the map frame until the image arrives (D-89).
    "--lh-map-placeholder": "#E0AC74",
    // Height the sticky glass HUD occupies, used by `scroll-padding-top` (O16): HUD <= 64px + 8px gap.
    "--lh-hud-offset": "72px",
  };
}
