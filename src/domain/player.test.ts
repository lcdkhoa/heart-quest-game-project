import { describe, expect, it } from "vitest";
import { normalizeName, validatePlayer } from "./player";

describe("player", () => {
  it("normalizeName trims, composes to NFC and collapses spaces", () => {
    expect(normalizeName("  Nguye\u0302\u0303n   An ")).toBe("Nguyễn An");
  });

  it("rejects empty and too-long names", () => {
    expect(validatePlayer("   ", "")).toMatchObject({ ok: false, field: "name" });
    expect(validatePlayer("a".repeat(66), "")).toMatchObject({ ok: false, field: "name" });
    expect(validatePlayer("a".repeat(65), "")).toMatchObject({ ok: true });
  });

  it("rejects too-long class names", () => {
    expect(validatePlayer("An", "x".repeat(21))).toMatchObject({
      ok: false,
      field: "className",
    });
    expect(validatePlayer("An", "x".repeat(20))).toMatchObject({ ok: true });
  });

  it("returns normalized value", () => {
    expect(validatePlayer("  An  Binh ", " 8A1 ")).toEqual({
      ok: true,
      value: { name: "An Binh", className: "8A1" },
    });
  });
});
