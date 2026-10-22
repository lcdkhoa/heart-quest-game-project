import type { ChapterSlug } from "@/content/types";

export type LayoutId = "landscape" | "portrait";

export interface Point {
  x: number;
  y: number;
}

export interface Waypoint extends Point {
  kind: "node" | "bead" | "step";
  chapter?: ChapterSlug;
  level?: number;
}

// Matches the 1737×906 illustration (public/images/map/ban-do-ngang.webp).
export const LANDSCAPE_VIEWBOX = { width: 1200, height: 626 } as const;
// Matches the 941×1672 illustration (public/images/map/ban-do-doc.webp).
export const PORTRAIT_VIEWBOX = { width: 360, height: 640 } as const;

export const LANDSCAPE_POINTS = {
  n1: { x: 345, y: 452 },
  n2: { x: 783, y: 410 },
  n3: { x: 495, y: 166 },
  tr: { x: 1051, y: 128 },
  c1: { x: 553, y: 573 },
  c2: { x: 808, y: 228 },
  c3: { x: 756, y: 6 },
} as const;

export const PORTRAIT_POINTS = {
  n1: { x: 126, y: 562 },
  n2: { x: 165, y: 408 },
  n3: { x: 249, y: 291 },
  tr: { x: 249, y: 92 },
  c1: { x: 283, y: 497 },
  c2: { x: 291, y: 386 },
  c3: { x: -11, y: 139 },
} as const;

export function qb(a: Point, c: Point, b: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
  };
}

export function segPath(a: Point, c: Point, b: Point): string {
  return `M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`;
}

export function quadBezierLength(a: Point, c: Point, b: Point, steps = 100): number {
  let len = 0;
  let prev = a;
  for (let i = 1; i <= steps; i++) {
    const pt = qb(a, c, b, i / steps);
    len += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    prev = pt;
  }
  return len;
}

export const LANDSCAPE_VESSEL_LENGTHS = {
  s1: quadBezierLength(LANDSCAPE_POINTS.n1, LANDSCAPE_POINTS.c1, LANDSCAPE_POINTS.n2),
  s2: quadBezierLength(LANDSCAPE_POINTS.n2, LANDSCAPE_POINTS.c2, LANDSCAPE_POINTS.n3),
  s3: quadBezierLength(LANDSCAPE_POINTS.n3, LANDSCAPE_POINTS.c3, LANDSCAPE_POINTS.tr),
} as const;

export const PORTRAIT_VESSEL_LENGTHS = {
  s1: quadBezierLength(PORTRAIT_POINTS.n1, PORTRAIT_POINTS.c1, PORTRAIT_POINTS.n2),
  s2: quadBezierLength(PORTRAIT_POINTS.n2, PORTRAIT_POINTS.c2, PORTRAIT_POINTS.n3),
  s3: quadBezierLength(PORTRAIT_POINTS.n3, PORTRAIT_POINTS.c3, PORTRAIT_POINTS.tr),
} as const;

export const LANDSCAPE_SEG_PATHS = {
  s1: segPath(LANDSCAPE_POINTS.n1, LANDSCAPE_POINTS.c1, LANDSCAPE_POINTS.n2),
  s2: segPath(LANDSCAPE_POINTS.n2, LANDSCAPE_POINTS.c2, LANDSCAPE_POINTS.n3),
  s3: segPath(LANDSCAPE_POINTS.n3, LANDSCAPE_POINTS.c3, LANDSCAPE_POINTS.tr),
} as const;

export const PORTRAIT_SEG_PATHS = {
  s1: segPath(PORTRAIT_POINTS.n1, PORTRAIT_POINTS.c1, PORTRAIT_POINTS.n2),
  s2: segPath(PORTRAIT_POINTS.n2, PORTRAIT_POINTS.c2, PORTRAIT_POINTS.n3),
  s3: segPath(PORTRAIT_POINTS.n3, PORTRAIT_POINTS.c3, PORTRAIT_POINTS.tr),
} as const;

export function buildWaypoints(layout: LayoutId): Waypoint[] {
  const pts = layout === "landscape" ? LANDSCAPE_POINTS : PORTRAIT_POINTS;
  const gt = qb(pts.n3, pts.c3, pts.tr, 0.5);

  const waypoints: Waypoint[] = [];

  // 0: Chapter 1 node
  waypoints.push({ ...pts.n1, kind: "node", chapter: "vuong-quoc-mau" });

  // 1..3: Chapter 1 level beads (3 levels -> t = 1/4, 2/4, 3/4)
  for (let i = 1; i <= 3; i++) {
    const pt = qb(pts.n1, pts.c1, pts.n2, i / 4);
    waypoints.push({ ...pt, kind: "bead", chapter: "vuong-quoc-mau", level: i });
  }

  // 4: Chapter 2 node
  waypoints.push({ ...pts.n2, kind: "node", chapter: "phao-dai-mien-dich" });

  // 5..9: Chapter 2 level beads (5 levels -> t = 1/6, 2/6, 3/6, 4/6, 5/6)
  for (let i = 1; i <= 5; i++) {
    const pt = qb(pts.n2, pts.c2, pts.n3, i / 6);
    waypoints.push({ ...pt, kind: "bead", chapter: "phao-dai-mien-dich", level: i });
  }

  // 10: Chapter 3 node
  waypoints.push({ ...pts.n3, kind: "node", chapter: "me-cung-trai-tim" });

  // 11..13: Chapter 3 level beads (3 levels along N3 -> Gate, t in [0, 0.5) -> t = (i/4) * 0.5 = i / 8)
  for (let i = 1; i <= 3; i++) {
    const pt = qb(pts.n3, pts.c3, pts.tr, (i / 4) * 0.5);
    waypoints.push({ ...pt, kind: "bead", chapter: "me-cung-trai-tim", level: i });
  }

  // 14: Gate node
  waypoints.push({ ...gt, kind: "node" });

  // 15..16: Hidden steps between Gate and Treasure
  const hiddenStep1 = qb(pts.n3, pts.c3, pts.tr, 0.67);
  waypoints.push({ ...hiddenStep1, kind: "step" });
  const hiddenStep2 = qb(pts.n3, pts.c3, pts.tr, 0.84);
  waypoints.push({ ...hiddenStep2, kind: "step" });

  // 17: Treasure node
  waypoints.push({ ...pts.tr, kind: "node" });

  return waypoints;
}
