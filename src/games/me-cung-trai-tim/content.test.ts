import { describe, expect, it } from "vitest";
import { CHAPTERS } from "@/content/chapters";
import {
  ALVEOLAR_LEFTOVER,
  ARRIVING_CELL,
  BREATH_IN,
  HEART_PHASES,
  LEVEL_NAMES,
  RESCUE_STAGES,
  TISSUES,
} from "./content";

describe("me-cung-trai-tim content", () => {
  it("matches chapter 3 level 3 max score with 10 points per rescue stage", () => {
    expect(RESCUE_STAGES.length * 10).toBe(CHAPTERS[2].levels[2].max);
  });

  it("keeps the level title in sync with the chapter definition", () => {
    expect(CHAPTERS[2].levels[2].title).toBe(LEVEL_NAMES[2]);
  });

  it("gives every stage three steps for the Cách chơi guide", () => {
    for (const s of RESCUE_STAGES) expect(s.steps).toHaveLength(3);
  });

  it("brings a red cell to the lungs with CO₂ and room for the O₂ of one breath", () => {
    const co2 = ARRIVING_CELL.filter((g) => g === "CO₂").length;
    expect(co2).toBeGreaterThan(0);
    expect(BREATH_IN.every((g) => g === "O₂")).toBe(true);
    expect(BREATH_IN).toHaveLength(co2);
    expect(ALVEOLAR_LEFTOVER).toBe("CO₂");
  });

  it("splits a 0,8-second cardiac cycle into nhĩ co 0,1 · thất co 0,3 · dãn chung 0,4", () => {
    expect(HEART_PHASES.map((p) => [p.id, p.sec])).toEqual([
      ["nhi", 0.1],
      ["that", 0.3],
      ["dan", 0.4],
    ]);
    expect(HEART_PHASES.reduce((s, p) => s + p.sec, 0)).toBeCloseTo(0.8);
  });

  it("drains the working muscle fastest", () => {
    const muscle = TISSUES.find((t) => t.id === "muscle")!;
    for (const t of TISSUES) expect(muscle.rate).toBeGreaterThanOrEqual(t.rate);
  });
});
