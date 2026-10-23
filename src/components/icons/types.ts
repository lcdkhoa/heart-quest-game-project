import type { SxProps, Theme } from "@mui/material";

export type IconAnimation = "flicker" | "draw";

export interface IconProps {
  /** Width & height in px. Default 24. */
  size?: number;
  /** When set, the icon is an accessible image (role=img + <title>); otherwise decorative (aria-hidden). */
  title?: string;
  /** Self-running animation: "flicker" (flame) or "draw" (self-drawing stroke on [data-draw]). Suppressed under reduced-motion. */
  animate?: IconAnimation;
  className?: string;
  sx?: SxProps<Theme>;
  /** Escape hatch for tests to target a specific icon after a swap away from
   *  MUI (which auto-injects a testid); forwarded verbatim to the root svg. */
  "data-testid"?: string;
}

export type IconName =
  | "help"
  | "check-circle"
  | "x"
  | "arrow"
  | "alert"
  | "sparkle"
  | "search"
  | "eye"
  | "graduation-cap"
  | "info"
  | "alert-circle"
  | "eye-off"
  | "play"
  | "pause"
  | "rewind-10"
  | "restart"
  | "replay"
  | "lock"
  | "check"
  | "clock"
  | "lightbulb"
  | "heart"
  | "user"
  | "map"
  | "download"
  | "printer"
  | "table";
