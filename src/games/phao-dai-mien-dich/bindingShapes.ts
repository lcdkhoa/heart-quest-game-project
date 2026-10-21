// Complementary antigen-antibody lock-and-key geometry (spec §4, §6).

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

export const CLEARANCE = 1;

/**
 * Protruding bump dimensions (spec §4.1).
 * circle: w = 2r, h = r.
 */
export const BUMP: Record<Shape, { w: number; h: number }> = {
  square: { w: 6, h: 13 },
  circle: { w: 16, h: 8 },
  triangle: { w: 12, h: 13 },
};

export const ARM_CX = [24, 76] as const;
export const ARM_TOP_Y = 20;
export const ANTIGEN_BASE_Y = 28;
export const ANTIBODY_OFFSET_Y = 32;
export const DOCK_OFFSET = ANTIBODY_OFFSET_Y + ARM_TOP_Y - ANTIGEN_BASE_Y; // 24
export const MIN_REJECT_GAP = 3.5;

function getNotchDims(shape: Shape): { halfWidth: number; depth: number } {
  const bump = BUMP[shape];
  if (shape === "circle") {
    const r = bump.h + CLEARANCE;
    return { halfWidth: r, depth: r };
  }
  return {
    halfWidth: bump.w / 2 + CLEARANCE,
    depth: bump.h + CLEARANCE,
  };
}

/**
 * Unified generator for bump and notch path commands.
 */
function shapeCommands(
  shape: Shape,
  kind: "bump" | "notch",
  cx = 0,
  cy = 0,
  includeMove = true,
): string {
  if (kind === "bump") {
    const { w, h } = BUMP[shape];
    const hw = w / 2;
    switch (shape) {
      case "square":
        return [
          includeMove ? `M ${cx - hw},${cy}` : `L ${cx - hw},${cy}`,
          `L ${cx - hw},${cy + h}`,
          `L ${cx + hw},${cy + h}`,
          `L ${cx + hw},${cy}`,
          "Z",
        ].join(" ");
      case "circle": {
        const r = h;
        return [
          includeMove ? `M ${cx - r},${cy}` : `L ${cx - r},${cy}`,
          `A ${r} ${r} 0 0 0 ${cx + r},${cy}`,
          "Z",
        ].join(" ");
      }
      case "triangle":
        return [
          includeMove ? `M ${cx - hw},${cy}` : `L ${cx - hw},${cy}`,
          `L ${cx},${cy + h}`,
          `L ${cx + hw},${cy}`,
          "Z",
        ].join(" ");
    }
  }

  // kind === "notch"
  const { halfWidth: hw, depth: d } = getNotchDims(shape);
  switch (shape) {
    case "square":
      return [
        ...(includeMove ? [`M ${cx - hw},${cy}`] : []),
        `L ${cx - hw},${cy + d}`,
        `L ${cx + hw},${cy + d}`,
        `L ${cx + hw},${cy}`,
      ].join(" ");
    case "circle": {
      const r = hw;
      return [
        ...(includeMove ? [`M ${cx - r},${cy}`] : []),
        `A ${r} ${r} 0 0 0 ${cx + r},${cy}`,
      ].join(" ");
    }
    case "triangle":
      return [
        ...(includeMove ? [`M ${cx - hw},${cy}`] : []),
        `L ${cx},${cy + d}`,
        `L ${cx + hw},${cy}`,
      ].join(" ");
  }
}

/**
 * Protruding bump path (epitope) centered at (0, 0), extending downward.
 */
export function bumpPath(shape: Shape): string {
  return shapeCommands(shape, "bump", 0, 0, true);
}

/**
 * Recessed notch path (paratope) centered at (0, 0), opening upward.
 */
export function notchPath(shape: Shape): string {
  return shapeCommands(shape, "notch", 0, 0, true);
}

/**
 * Generates the SVG path segment for a notch centered at (cx, cy) opening upward.
 */
export function notchSegment(shape: Shape, cx: number, cy: number): string {
  return shapeCommands(shape, "notch", cx, cy, false);
}

/**
 * Full Y-shaped antibody outline.
 * When paratope is undefined, arm tips are flat (empty slot).
 */
export function antibodyOutline(paratope?: Shape): string {
  if (!paratope) {
    return [
      "M 12 20",
      "L 36 20",
      "C 36 44, 42 54, 44 58",
      "C 46 62, 54 62, 56 58",
      "C 58 54, 64 44, 64 20",
      "L 88 20",
      "C 88 44, 62 55, 58 64",
      "L 58 92",
      "C 58 96, 42 96, 42 92",
      "L 42 64",
      "C 38 55, 12 44, 12 20",
      "Z",
    ].join(" ");
  }

  const { halfWidth: hw } = getNotchDims(paratope);
  return [
    "M 12 20",
    `L ${ARM_CX[0] - hw} 20`,
    notchSegment(paratope, ARM_CX[0], ARM_TOP_Y),
    "L 36 20",
    "C 36 44, 42 54, 44 58",
    "C 46 62, 54 62, 56 58",
    "C 58 54, 64 44, 64 20",
    `L ${ARM_CX[1] - hw} 20`,
    notchSegment(paratope, ARM_CX[1], ARM_TOP_Y),
    "L 88 20",
    "C 88 44, 62 55, 58 64",
    "L 58 92",
    "C 58 96, 42 96, 42 92",
    "L 42 64",
    "C 38 55, 12 44, 12 20",
    "Z",
  ].join(" ");
}

interface Point {
  x: number;
  y: number;
}

function sampleBump(shape: Shape): Point[] {
  const pts: Point[] = [];
  const N = 400;
  if (shape === "square") {
    const hw = BUMP.square.w / 2;
    const h = BUMP.square.h;
    pts.push({ x: -hw, y: 0 }, { x: -hw, y: h }, { x: hw, y: h }, { x: hw, y: 0 });
    const count = Math.floor(N / 3);
    for (let i = 1; i < count; i++) pts.push({ x: -hw, y: (i / count) * h });
    for (let i = 1; i < count; i++) pts.push({ x: -hw + (i / count) * (2 * hw), y: h });
    for (let i = 1; i < count; i++) pts.push({ x: hw, y: h - (i / count) * h });
  } else if (shape === "circle") {
    const r = BUMP.circle.h;
    pts.push({ x: -r, y: 0 }, { x: 0, y: r }, { x: r, y: 0 });
    for (let i = 0; i <= N; i++) {
      const phi = (i / N) * Math.PI;
      pts.push({ x: -r * Math.cos(phi), y: r * Math.sin(phi) });
    }
  } else if (shape === "triangle") {
    const hw = BUMP.triangle.w / 2;
    const h = BUMP.triangle.h;
    pts.push({ x: -hw, y: 0 }, { x: 0, y: h }, { x: hw, y: 0 });
    const count = Math.floor(N / 2);
    for (let i = 1; i < count; i++) {
      const u = i / count;
      pts.push({ x: -hw + u * hw, y: u * h });
      pts.push({ x: u * hw, y: h - u * h });
    }
  }
  return pts;
}

function isInsideNotch(paratope: Shape, x: number, y: number): boolean {
  const { halfWidth: hw, depth: d } = getNotchDims(paratope);
  if (paratope === "square") {
    return Math.abs(x) <= hw && y <= d;
  }
  if (paratope === "circle") {
    return x * x + y * y <= hw * hw && y <= d;
  }
  if (paratope === "triangle") {
    return y <= d && Math.abs(x) <= hw * (1 - y / d);
  }
  return false;
}

function hasCollision(pts: readonly Point[], paratope: Shape, t: number): boolean {
  for (const pt of pts) {
    const Y = pt.y + t;
    if (Y > 0) {
      if (!isInsideNotch(paratope, pt.x, Y)) return true;
    }
  }
  return false;
}

function computeRestGap(epitope: Shape, paratope: Shape): number {
  if (epitope === paratope) return 0;
  const pts = sampleBump(epitope);
  let low = -30;
  let high = 0;
  for (let i = 0; i < 30; i++) {
    const mid = (low + high) / 2;
    if (hasCollision(pts, paratope, mid)) {
      high = mid;
    } else {
      low = mid;
    }
  }
  return -low;
}

let memoizedGaps: Record<Shape, Record<Shape, number>> | null = null;

/**
 * Vertical gap (viewBox units) from antigen base to notch mouth at first contact (spec §4.2).
 * Lazy memoization at first call.
 */
export function restGap(epitope: Shape, paratope: Shape): number {
  if (epitope === paratope) return 0;
  if (!memoizedGaps) {
    const shapes: readonly Shape[] = ["triangle", "circle", "square"];
    const table = {} as Record<Shape, Record<Shape, number>>;
    for (const e of shapes) {
      table[e] = {} as Record<Shape, number>;
      for (const p of shapes) {
        table[e][p] = computeRestGap(e, p);
      }
    }
    memoizedGaps = table;
  }
  return memoizedGaps[epitope][paratope];
}
