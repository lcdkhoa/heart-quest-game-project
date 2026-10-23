import { Box, type SxProps, type Theme } from "@mui/material";
import { tokens } from "@/styles/color";

// ─── PageContainer — the one tiered content column ───────────────────────────
// Every app screen (admin / teach / account / detail pages) wraps its content in
// this instead of hand-rolling a max-width. Three tiers only, read straight from
// `tokens.layout` — see docs/design_philosophy.md §7:
//   reading 720  · single-column read/entry (forms, settings, auth, lesson body)
//   content 1080 · standard lists & detail (dashboards, editors, detail panels)
//   wide    1280 · dense tables & browse grids (admin tables, course browse)
// Gutter + vertical rhythm are fixed: px {16,24}, py 40 (tokens.space.10).
//
// Quest stage tiers (docs/specs/2026-10-23-quest-stage-design.md §4.2) — used by every
// Heart Quest screen so the HUD, footer and content share one column:
//   stage 1200 · map, final gate
//   focus 1000 · video, brief, level, reward, treasure (a 1000 column nested in the 1200 one)
// Outer width is `min(1200px, 100% - 2 * gutter)` (gutter 16 below md, 24 from md); py 24.

const TIER_MAX_WIDTH = {
  reading: tokens.layout.reading,
  content: tokens.layout.content,
  wide: tokens.layout.wide,
} as const;

const GUTTER_MOBILE = tokens.layout.gutterMobile;
const GUTTER = tokens.layout.gutter;

/** The shared quest-stage column: `min(1200px, 100% - 2 * gutter)`. HUD, footer and content use it so their edges line up. */
export const stageColumnSx = {
  width: {
    xs: `calc(100% - ${2 * GUTTER_MOBILE}px)`,
    md: `calc(100% - ${2 * GUTTER}px)`,
  },
  maxWidth: tokens.layout.stage,
  mx: "auto",
} as const;

export type PageTier = keyof typeof TIER_MAX_WIDTH | "stage" | "focus";

interface PageContainerProps {
  tier?: PageTier;
  children: React.ReactNode;
  /** Rendered element — defaults to <main> for the primary content region. */
  component?: React.ElementType;
  sx?: SxProps<Theme>;
}

export default function PageContainer({
  tier = "content",
  children,
  component = "main",
  sx,
}: PageContainerProps) {
  if (tier === "stage" || tier === "focus") {
    return (
      <Box
        component={component}
        data-tier={tier}
        sx={{
          ...stageColumnSx,
          py: 3, // 24 (tokens.space.6)
          ...sx,
        }}
      >
        {tier === "focus" ? (
          <Box sx={{ maxWidth: tokens.layout.focus, mx: "auto" }}>{children}</Box>
        ) : (
          children
        )}
      </Box>
    );
  }

  return (
    <Box
      component={component}
      data-tier={tier}
      sx={{
        width: "100%",
        maxWidth: TIER_MAX_WIDTH[tier],
        mx: "auto",
        px: { xs: 2, md: 3 }, // 16 → 24 (tokens.space.4 → .6)
        py: 5, // 40 (tokens.space.10)
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}
