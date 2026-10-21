import { describe, expect, it } from "vitest";
import { completedProgress, playerOnly } from "../../e2e/helpers/progress";
import { parseProgress } from "./progressSchema";

describe("progressSchema backward compatibility (AC-A1)", () => {
  it("AC-A1: old JSON shape lacking all new fields parses cleanly and sets defaults", () => {
    // completedProgress() from e2e/helpers/progress.ts lacks all new clock fields:
    const oldData = completedProgress();
    const parsed = parseProgress(oldData);

    expect(parsed).not.toBeNull();
    if (!parsed) throw new Error("Expected parsed progress to not be null");

    // All player and chapter fields preserved:
    expect(parsed.player?.name).toBe("Nguyễn Văn An");
    expect(parsed.player?.className).toBe("8A1");
    expect(parsed.gateSolvedAt).not.toBeNull();
    expect(parsed.certificateIssuedAt).not.toBeNull();

    // New clock fields have defaults (0 / {}):
    expect(parsed.gateElapsedMs).toBe(0);
    expect(parsed.gatePendingMs).toBe(0);
    expect(parsed.clockCoveredUntil).toBe(0);

    for (const slug of ["vuong-quoc-mau", "phao-dai-mien-dich", "me-cung-trai-tim"] as const) {
      expect(parsed.chapters[slug].pendingMs).toEqual({});
      for (const level of Object.values(parsed.chapters[slug].levels)) {
        expect(level?.elapsedMs).toBe(0);
        expect(level?.raw).toBeGreaterThan(0);
      }
    }
  });

  it("old playerOnly data parses cleanly", () => {
    const oldData = playerOnly();
    const parsed = parseProgress(oldData);
    expect(parsed).not.toBeNull();
    expect(parsed?.gateElapsedMs).toBe(0);
  });

  it("rejects invalid progress", () => {
    expect(parseProgress(null)).toBeNull();
    expect(parseProgress({})).toBeNull();
    expect(parseProgress({ player: "invalid" })).toBeNull();
    // Negative elapsedMs
    const invalid = {
      ...completedProgress(),
      gateElapsedMs: -100,
    };
    expect(parseProgress(invalid)).toBeNull();
  });

  it("preserves explicit clock fields when present", () => {
    const withClock = {
      ...completedProgress(),
      gateElapsedMs: 45000,
      gatePendingMs: 5000,
      clockCoveredUntil: 1729480000000,
    };
    const parsed = parseProgress(withClock);
    expect(parsed).not.toBeNull();
    expect(parsed?.gateElapsedMs).toBe(45000);
    expect(parsed?.gatePendingMs).toBe(5000);
    expect(parsed?.clockCoveredUntil).toBe(1729480000000);
  });
});
