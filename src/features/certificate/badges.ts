/**
 * Relic badge geometry shared by the canvas renderer (draw.ts, via Path2D) and the HTML view
 * (inline SVG), so the two cannot drift. Paths are centred on (0,0) inside a circle of radius 44.
 */
export type BadgeKind = "drop" | "shield" | "heart";

export const BADGE_RADIUS = 44;

export const BADGE_COLORS = {
  ink: "#4a2f1a",
  paper: "#fbf1d6",
  drop: "#d2434d",
  shield: "#3f7fbf",
  heart: "#d9a52b",
} as const;

const HEART_R = 22;

export const BADGE_PATHS: Record<BadgeKind, string> = {
  drop: "M0 -26 C26 2 22 26 0 26 C-22 26 -26 2 0 -26 Z",
  shield: "M-22 -22 L22 -22 L22 4 Q22 22 0 30 Q-22 22 -22 4 Z",
  heart: `M0 ${HEART_R * 0.9} C${-HEART_R * 1.6} ${-HEART_R * 0.1} ${-HEART_R * 0.7} ${-HEART_R * 1.2} 0 ${-HEART_R * 0.4} C${HEART_R * 0.7} ${-HEART_R * 1.2} ${HEART_R * 1.6} ${-HEART_R * 0.1} 0 ${HEART_R * 0.9} Z`,
};

export const BADGE_KINDS: BadgeKind[] = ["drop", "shield", "heart"];
