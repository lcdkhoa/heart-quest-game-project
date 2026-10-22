import { describe, expect, it } from "vitest";
import { buildWaypoints } from "./layout";
import { lastBeadWaypoint, restingWaypoint } from "./mapModel";
import { buildHopTimeline, planReveal } from "./reveal";

describe("reveal planning and timeline", () => {
  describe("planReveal", () => {
    it("returns animate=false and lands at now when seen is null (first visit)", () => {
      const res = planReveal(null, 2);
      expect(res.animate).toBe(false);
      expect(res.from).toBe(restingWaypoint(2));
      expect(res.to).toBe(restingWaypoint(2));
    });

    it("returns animate=true from the cleared chapter's last bead to now when seen < now", () => {
      const res = planReveal(1, 3);
      expect(res.animate).toBe(true);
      expect(res.from).toBe(lastBeadWaypoint(1));
      expect(res.from).toBe(9);
      expect(res.to).toBe(restingWaypoint(3));
    });

    it("starts from the treasure-side node when seen is past the chapters", () => {
      const res = planReveal(3, 4);
      expect(res.animate).toBe(true);
      expect(res.from).toBe(restingWaypoint(3));
      expect(res.to).toBe(restingWaypoint(4));
    });

    it("rests on the given waypoint (a passed level bead) when nothing new was unlocked", () => {
      const res = planReveal(1, 1, 6);
      expect(res).toEqual({ from: 6, to: 6, animate: false });
    });

    it("returns animate=false and snaps to now when seen > now (reset or switch player)", () => {
      const res = planReveal(3, 1);
      expect(res.animate).toBe(false);
      expect(res.from).toBe(restingWaypoint(1));
      expect(res.to).toBe(restingWaypoint(1));
    });

    it("returns animate=false when seen === now", () => {
      const res = planReveal(2, 2);
      expect(res.animate).toBe(false);
      expect(res.from).toBe(restingWaypoint(2));
      expect(res.to).toBe(restingWaypoint(2));
    });

    it("returns animate=false when milestone changes from 4 to 5 because both share treasure waypoint", () => {
      const res = planReveal(4, 5);
      expect(res.animate).toBe(false);
      expect(res.from).toBe(restingWaypoint(5));
      expect(res.to).toBe(restingWaypoint(5));
    });
  });

  describe("buildHopTimeline", () => {
    const wps = buildWaypoints("landscape");

    it("returns empty array when from == to or from > to", () => {
      expect(buildHopTimeline(4, 4, wps)).toEqual([]);
      expect(buildHopTimeline(4, 2, wps)).toEqual([]);
    });

    it("builds timeline hops with correct step durations, delays and facing", () => {
      // 0 -> 4: N1 to N2 (hops: 1, 2, 3, 4)
      const hops = buildHopTimeline(0, 4, wps);
      expect(hops.length).toBe(4);

      // Hop 1 (bead 1): initial delay 450ms, dur 330ms
      expect(hops[0].index).toBe(1);
      expect(hops[0].delayMs).toBe(450);
      expect(hops[0].durMs).toBe(330);
      expect(hops[0].facing).toBe(1); // moving right in landscape from N1(340) to bead1

      // Hop 2
      expect(hops[1].index).toBe(2);
      expect(hops[1].delayMs).toBe(450 + 330);
      expect(hops[1].durMs).toBe(330);

      // Hop 3
      expect(hops[2].index).toBe(3);
      expect(hops[2].delayMs).toBe(450 + 330 * 2);

      // Hop 4
      expect(hops[3].index).toBe(4);
      expect(hops[3].delayMs).toBe(450 + 330 * 3);
    });

    it("uses 240ms duration for hidden steps (kind: 'step')", () => {
      // Gate is 14, steps are 15, 16, Treasure is 17
      const hops = buildHopTimeline(14, 17, wps);
      expect(hops.length).toBe(3);
      // Hop to 15 (step)
      expect(hops[0].index).toBe(15);
      expect(hops[0].durMs).toBe(240);
      // Hop to 16 (step)
      expect(hops[1].index).toBe(16);
      expect(hops[1].durMs).toBe(240);
      // Hop to 17 (node)
      expect(hops[2].index).toBe(17);
      expect(hops[2].durMs).toBe(330);
    });

    it("clamps total timeline duration to at most 6000ms by scaling proportionally", () => {
      // Long jump from 0 to 17 (17 hops)
      const hops = buildHopTimeline(0, 17, wps);
      expect(hops.length).toBe(17);

      const lastHop = hops[hops.length - 1];
      const totalMs = lastHop.delayMs + lastHop.durMs;
      expect(totalMs).toBeLessThanOrEqual(6000.01);
    });

    it("detects facing direction properly when moving backwards along x axis", () => {
      // In landscape, N2 is at x=840, N3 is at x=500. So moving 4 -> 10 goes left (facing -1).
      const hops = buildHopTimeline(4, 10, wps);
      // Check that at least some hops going from x=840 towards x=500 have facing -1
      const leftHops = hops.filter((h) => h.facing === -1);
      expect(leftHops.length).toBeGreaterThan(0);
    });
  });
});
