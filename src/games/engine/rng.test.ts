import { describe, expect, it } from "vitest";
import { seeded, shuffle } from "./rng";

describe("shuffle", () => {
  it("is deterministic for the same seed", () => {
    expect(shuffle([1, 2, 3, 4], seeded(1))).toEqual(shuffle([1, 2, 3, 4], seeded(1)));
  });

  it("does not mutate and keeps every element", () => {
    const xs = [1, 2, 3, 4, 5, 6];
    const out = shuffle(xs, seeded(7));
    expect(xs).toEqual([1, 2, 3, 4, 5, 6]);
    expect([...out].sort()).toEqual(xs);
  });
});
