import { describe, expect, it } from "vitest";
import { immuneLevelScore } from "./scoring";

describe("immuneLevelScore", () => {
  it("loses 15 per error and never drops below 35", () => {
    expect([0, 1, 2, 3, 4, 5, 9].map(immuneLevelScore)).toEqual([100, 85, 70, 55, 40, 35, 35]);
  });
});
