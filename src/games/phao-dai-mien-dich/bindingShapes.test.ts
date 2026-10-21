import { describe, expect, it } from "vitest";
import { bumpPath, fits, notchPath, notchSegment, Shape, SHAPE_NAME } from "./bindingShapes";

const SHAPES: readonly Shape[] = ["triangle", "circle", "square"];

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

  describe("bumpPath and notchPath", () => {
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

    it("does not contain NaN in any bump or notch path", () => {
      for (const shape of SHAPES) {
        expect(bumpPath(shape)).not.toContain("NaN");
        expect(notchPath(shape)).not.toContain("NaN");
        expect(notchSegment(shape, 24, 20)).not.toContain("NaN");
      }
    });

    it("provides correct Vietnamese spoken names without visual leakage", () => {
      expect(SHAPE_NAME.triangle).toBe("tam giác");
      expect(SHAPE_NAME.circle).toBe("tròn");
      expect(SHAPE_NAME.square).toBe("vuông");
    });
  });
});
