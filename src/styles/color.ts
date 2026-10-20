// ─── Compatibility shim over the 3-tier token system ─────────────────────────
// Tier 1 (primitive ramps/scales) lives in `brand.config.ts`; tier 2 (the
// semantic map) lives in `semantic.ts`. This module preserves the `tokens` /
// `color` export shape the Modern* components import.
//
// New code should prefer the semantic layer via `theme.palette.*` or `var(--lh-*)`.
// ─────────────────────────────────────────────────────────────────────────────

import { fonts, layout, motion, radius, ramps, space } from "./brand.config";

export const tokens = {
  // Role-named ramps.
  primary: ramps.primary,
  accent: ramps.accent,
  premium: ramps.premium,
  success: ramps.success,
  error: ramps.error,
  info: ramps.info,
  neutral: ramps.neutral,

  // Scales.
  radius,
  space,
  layout,
  motion,
  fonts,
} as const;

export const color = {
  black: "#000000",
  white: "#FFFFFF",
  tokens,
} as const;
