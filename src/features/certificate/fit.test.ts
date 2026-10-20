import { describe, expect, it } from "vitest";
import { fitFontSize } from "./fit";

describe("fitFontSize", () => {
  it("returns the largest size that fits", () => {
    expect(fitFontSize((s) => s * 10, 800)).toBe(80);
  });
  it("never goes below the minimum", () => {
    expect(fitFontSize((s) => s * 100, 800)).toBe(40);
  });
  it("caps at the maximum", () => {
    expect(fitFontSize((s) => s, 800)).toBe(97);
    expect(fitFontSize((s) => s, 800, 60)).toBe(60);
  });
});
