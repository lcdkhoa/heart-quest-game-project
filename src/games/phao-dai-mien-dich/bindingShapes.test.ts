import { describe, expect, it } from "vitest";
import {
  antibodyOutline,
  ARM_CX,
  ARM_TOP_Y,
  BUMP,
  bumpPath,
  CLEARANCE,
  DOCK_OFFSET,
  fits,
  MIN_REJECT_GAP,
  notchPath,
  notchSegment,
  restGap,
  type Shape,
  SHAPE_NAME,
} from "./bindingShapes";

const SHAPES: readonly Shape[] = ["triangle", "circle", "square"];

const EXPECTED_GAPS: Record<Shape, Record<Shape, number>> = {
  square: { square: 0, circle: 4.52, triangle: 5.0 },
  circle: { square: 6.9, circle: 0, triangle: 3.86 },
  triangle: { square: 4.29, circle: 4.0, triangle: 0 },
};

describe("bindingShapes", () => {
  describe("fits — 3x3 compatibility matrix", () => {
    it.each([
      ["triangle", "triangle", true],
      ["triangle", "circle", false],
      ["triangle", "square", false],
      ["circle", "triangle", false],
      ["circle", "circle", true],
      ["circle", "square", false],
      ["square", "triangle", false],
      ["square", "circle", false],
      ["square", "square", true],
    ] as const)("fits(%s, %s) is %s", (epitope, paratope, expected) => {
      expect(fits(epitope, paratope)).toBe(expected);
    });
  });

  describe("constants and layout geometry", () => {
    it("satisfies DOCK_OFFSET === 24 and MIN_REJECT_GAP === 3.5", () => {
      expect(DOCK_OFFSET).toBe(24);
      expect(MIN_REJECT_GAP).toBe(3.5);
      expect(CLEARANCE).toBe(1);
    });

    it("verifies notch dimensions: widest <= 18 and narrowest >= 8", () => {
      // Square notch width: BUMP.square.w + 2 * CLEARANCE = 6 + 2 = 8
      // Circle notch width: 2 * (BUMP.circle.h + CLEARANCE) = 2 * (8 + 1) = 18
      // Triangle notch width: BUMP.triangle.w + 2 * CLEARANCE = 12 + 2 = 14
      const squareNotchW = BUMP.square.w + 2 * CLEARANCE;
      const circleNotchW = 2 * (BUMP.circle.h + CLEARANCE);
      const triangleNotchW = BUMP.triangle.w + 2 * CLEARANCE;

      expect(squareNotchW).toBeGreaterThanOrEqual(8);
      expect(circleNotchW).toBeLessThanOrEqual(18);
      expect(triangleNotchW).toBeGreaterThanOrEqual(8);
      expect(triangleNotchW).toBeLessThanOrEqual(18);
    });
  });

  describe("bumpPath, notchPath, notchSegment, antibodyOutline", () => {
    it("has distinct bump paths for every shape", () => {
      const bumps = SHAPES.map(bumpPath);
      const uniqueBumps = new Set(bumps);
      expect(uniqueBumps.size).toBe(SHAPES.length);
    });

    it("has distinct notch paths for every shape", () => {
      const notches = SHAPES.map(notchPath);
      const uniqueNotches = new Set(notches);
      expect(uniqueNotches.size).toBe(SHAPES.length);
    });

    it("does not contain NaN in any bump, notch, segment, or antibody outline path", () => {
      for (const shape of SHAPES) {
        expect(bumpPath(shape)).not.toContain("NaN");
        expect(notchPath(shape)).not.toContain("NaN");
        expect(notchSegment(shape, ARM_CX[0], ARM_TOP_Y)).not.toContain("NaN");
        expect(antibodyOutline(shape)).not.toContain("NaN");
      }
      expect(antibodyOutline()).not.toContain("NaN");
    });

    it("notchSegment(s, 0, 0) gives the same points as notchPath(s) after stripping initial move", () => {
      for (const shape of SHAPES) {
        const fullNotch = notchPath(shape);
        const segment = notchSegment(shape, 0, 0);

        // Normalize spaces and commas
        const norm = (s: string) => s.replace(/,/g, " ").replace(/\s+/g, " ").trim();
        // Remove leading M command: e.g. "M -4 0" or "M -7 0" or "M -9 0"
        const strippedFull = norm(fullNotch).replace(/^M\s*[-0-9.]+\s*[-0-9.]+\s*/, "");
        const normalizedSegment = norm(segment);

        expect(normalizedSegment).toBe(strippedFull);
      }
    });

    it("provides correct Vietnamese spoken names without visual leakage", () => {
      expect(SHAPE_NAME.triangle).toBe("tam giác");
      expect(SHAPE_NAME.circle).toBe("tròn");
      expect(SHAPE_NAME.square).toBe("vuông");
    });
  });

  describe("restGap (spec §4.2)", () => {
    it("returns restGap(s, s) === 0 for all 3 shapes", () => {
      for (const shape of SHAPES) {
        expect(restGap(shape, shape)).toBe(0);
      }
    });

    it("returns restGap(e, p) >= MIN_REJECT_GAP for all 6 wrong pairs", () => {
      for (const e of SHAPES) {
        for (const p of SHAPES) {
          if (e !== p) {
            expect(restGap(e, p)).toBeGreaterThanOrEqual(MIN_REJECT_GAP);
          }
        }
      }
    });

    it("matches expected table from spec §4.2 within +/-0.15 tolerance", () => {
      for (const e of SHAPES) {
        for (const p of SHAPES) {
          const actual = restGap(e, p);
          const expected = EXPECTED_GAPS[e][p];
          expect(Math.abs(actual - expected)).toBeLessThanOrEqual(0.15);
        }
      }
    });
  });
});
