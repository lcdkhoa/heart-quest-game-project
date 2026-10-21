// Complementary antigen-antibody lock-and-key geometry (spec §6.1, §6.2).

export type Shape = "triangle" | "circle" | "square";

/** Spoken shape name (aria only, never in visible text). */
export const SHAPE_NAME: Record<Shape, string> = {
  triangle: "tam giác",
  circle: "tròn",
  square: "vuông",
};

/**
 * Complementary fit: a recess of shape S accepts only a protrusion of the same shape S.
 */
export function fits(epitope: Shape, paratope: Shape): boolean {
  return epitope === paratope;
}

export const NOTCH_WIDTH = 16;
export const NOTCH_DEPTH = 12;
export const BUMP_WIDTH = 14;
export const BUMP_DEPTH = 11;

/**
 * Protruding bump path (epitope) centered at (0, 0), extending downward.
 * Clearance: 1 unit on each side and at the bottom against notchPath.
 */
export function bumpPath(shape: Shape): string {
  switch (shape) {
    case "triangle":
      return "M -7,0 L 0,11 L 7,0 Z";
    case "circle":
      return "M -7,0 A 7 7 0 0 0 7,0 Z";
    case "square":
      return "M -7,0 L -7,11 L 7,11 L 7,0 Z";
  }
}

/**
 * Recessed notch path (paratope) centered at (0, 0), opening upward.
 * Begins at (-8, 0) and ends at (8, 0).
 */
export function notchPath(shape: Shape): string {
  switch (shape) {
    case "triangle":
      return "M -8,0 L 0,12 L 8,0";
    case "circle":
      return "M -8,0 A 8 8 0 0 0 8,0";
    case "square":
      return "M -8,0 L -8,12 L 8,12 L 8,0";
  }
}

/**
 * Generates the SVG path segment for a notch centered at (cx, cy) opening upward.
 * Assumes the pen is currently at (cx - 8, cy).
 * Ends with the pen at (cx + 8, cy).
 */
export function notchSegment(shape: Shape, cx: number, cy: number): string {
  switch (shape) {
    case "triangle":
      return `L ${cx} ${cy + 12} L ${cx + 8} ${cy}`;
    case "circle":
      return `A 8 8 0 0 0 ${cx + 8} ${cy}`;
    case "square":
      return `L ${cx - 8} ${cy + 12} L ${cx + 8} ${cy + 12} L ${cx + 8} ${cy}`;
  }
}
