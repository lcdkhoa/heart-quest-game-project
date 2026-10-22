import { describe, expect, it } from "vitest";
import { CHAPTERS } from "@/content/chapters";
import { GAS_TOKENS, LEVEL_NAMES, PULSE_WINDOW, RESCUE_STAGES } from "./content";

describe("me-cung-trai-tim content", () => {
  it("sends O₂ from the alveoli into the blood and CO₂ the other way", () => {
    for (const g of GAS_TOKENS) {
      expect(g.target).toBe(g.gas === "O₂" ? "blood" : "lung");
      expect(g.place).not.toBe(g.target);
    }
  });

  it("matches chapter 3 level 3 max score with 10 points per rescue stage", () => {
    expect(RESCUE_STAGES.length * 10).toBe(CHAPTERS[2].levels[2].max);
  });

  it("keeps the level title in sync with the chapter definition", () => {
    expect(CHAPTERS[2].levels[2].title).toBe(LEVEL_NAMES[2]);
  });

  it("has a pulse window inside one cycle", () => {
    expect(PULSE_WINDOW[0]).toBeGreaterThan(0);
    expect(PULSE_WINDOW[1]).toBeLessThan(1);
  });
});
