import { describe, expect, it } from "vitest";
import {
  LANDSCAPE_VIEWBOX,
  PORTRAIT_VIEWBOX,
  buildWaypoints,
  qb,
  quadBezierLength,
  segPath,
} from "./layout";

describe("map layout", () => {
  it("builds identical waypoint count and kinds for landscape and portrait", () => {
    const land = buildWaypoints("landscape");
    const port = buildWaypoints("portrait");

    expect(land.length).toBe(18);
    expect(port.length).toBe(18);

    for (let i = 0; i < land.length; i++) {
      expect(land[i].kind).toBe(port[i].kind);
      expect(land[i].chapter).toBe(port[i].chapter);
      expect(land[i].level).toBe(port[i].level);
    }
  });

  it("places beads for each chapter matching level count (3, 5, 3)", () => {
    const land = buildWaypoints("landscape");
    const ch1Beads = land.filter((w) => w.kind === "bead" && w.chapter === "vuong-quoc-mau");
    const ch2Beads = land.filter((w) => w.kind === "bead" && w.chapter === "phao-dai-mien-dich");
    const ch3Beads = land.filter((w) => w.kind === "bead" && w.chapter === "me-cung-trai-tim");

    expect(ch1Beads.map((b) => b.level)).toEqual([1, 2, 3]);
    expect(ch2Beads.map((b) => b.level)).toEqual([1, 2, 3, 4, 5]);
    expect(ch3Beads.map((b) => b.level)).toEqual([1, 2, 3]);
  });

  it("keeps all waypoints inside viewBox", () => {
    const land = buildWaypoints("landscape");
    for (const w of land) {
      expect(w.x).toBeGreaterThanOrEqual(0);
      expect(w.x).toBeLessThanOrEqual(LANDSCAPE_VIEWBOX.width);
      expect(w.y).toBeGreaterThanOrEqual(0);
      expect(w.y).toBeLessThanOrEqual(LANDSCAPE_VIEWBOX.height);
    }

    const port = buildWaypoints("portrait");
    for (const w of port) {
      expect(w.x).toBeGreaterThanOrEqual(0);
      expect(w.x).toBeLessThanOrEqual(PORTRAIT_VIEWBOX.width);
      expect(w.y).toBeGreaterThanOrEqual(0);
      expect(w.y).toBeLessThanOrEqual(PORTRAIT_VIEWBOX.height);
    }
  });

  it("maintains minimum 44px touch distance between interactive nodes in portrait (360px)", () => {
    const port = buildWaypoints("portrait");
    const nodes = port.filter((w) => w.kind === "node");
    expect(nodes.length).toBe(5);

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        expect(dist).toBeGreaterThanOrEqual(44);
      }
    }
  });

  it("computes quadratic bezier curve and arc length accurately", () => {
    const a = { x: 0, y: 0 };
    const c = { x: 50, y: 0 };
    const b = { x: 100, y: 0 };
    // Straight line
    expect(qb(a, c, b, 0.5)).toEqual({ x: 50, y: 0 });
    expect(quadBezierLength(a, c, b)).toBeCloseTo(100, 1);
    expect(segPath(a, c, b)).toBe("M 0 0 Q 50 0 100 0");
  });
});
