import { describe, expect, it } from "vitest";
import { emptyProgress, type Progress } from "./progress";
import {
  accrueStageTime,
  chapterElapsedMs,
  formatClock,
  formatHms,
  gateElapsedTotalMs,
  isStageLocked,
  totalElapsedMs,
  type StageKey,
} from "./stageClock";

describe("stageClock", () => {
  const levelStage: StageKey = { kind: "level", chapter: "vuong-quoc-mau", level: 1 };
  const gateStage: StageKey = { kind: "gate" };

  it("isStageLocked returns true when level completed or gate solved", () => {
    const p0 = emptyProgress();
    expect(isStageLocked(p0, levelStage)).toBe(false);
    expect(isStageLocked(p0, gateStage)).toBe(false);

    const withLevel: Progress = {
      ...p0,
      chapters: {
        ...p0.chapters,
        "vuong-quoc-mau": {
          ...p0.chapters["vuong-quoc-mau"],
          levels: {
            1: {
              raw: 40,
              max: 40,
              errors: 0,
              hints: 0,
              completedAt: "2026-10-21T00:00:00Z",
              elapsedMs: 5000,
            },
          },
        },
      },
    };
    expect(isStageLocked(withLevel, levelStage)).toBe(true);

    const withGate: Progress = {
      ...p0,
      gateSolvedAt: "2026-10-21T00:00:00Z",
    };
    expect(isStageLocked(withGate, gateStage)).toBe(true);
  });

  it("accrueStageTime: AC-A4 returns same identity if locked or to <= start", () => {
    const p0 = emptyProgress();
    const withGate: Progress = { ...p0, gateSolvedAt: "2026-10-21T00:00:00Z" };
    expect(accrueStageTime(withGate, gateStage, 1000, "2026-10-21T00:01:00Z")).toBe(withGate);

    // to <= start
    const p = accrueStageTime(p0, levelStage, 5000, "1970-01-01T00:00:04.000Z");
    expect(p).toBe(p0);
  });

  it("accrueStageTime: accrues time into pendingMs and gatePendingMs", () => {
    const p0 = emptyProgress();
    const p1 = accrueStageTime(p0, levelStage, 1000, "1970-01-01T00:00:06.000Z");
    expect(p1.chapters["vuong-quoc-mau"].pendingMs?.[1]).toBe(5000);
    expect(p1.clockCoveredUntil).toBe(6000);

    const p2 = accrueStageTime(p1, gateStage, 6000, "1970-01-01T00:00:10.000Z");
    expect(p2.gatePendingMs).toBe(4000);
    expect(p2.clockCoveredUntil).toBe(10000);
  });

  it("accrueStageTime: AC-A5 prevents double-counting on overlapping intervals", () => {
    const p0 = emptyProgress();
    // Tab 1 or tick 1: from 1000 to 6000 -> 5000 ms
    const p1 = accrueStageTime(p0, levelStage, 1000, "1970-01-01T00:00:06.000Z");
    expect(p1.chapters["vuong-quoc-mau"].pendingMs?.[1]).toBe(5000);
    expect(p1.clockCoveredUntil).toBe(6000);

    // Tab 2 or tick 2 overlapping: from 4000 to 8000 -> only accrues 6000 to 8000 (2000 ms)
    const p2 = accrueStageTime(p1, levelStage, 4000, "1970-01-01T00:00:08.000Z");
    expect(p2.chapters["vuong-quoc-mau"].pendingMs?.[1]).toBe(7000);
    expect(p2.clockCoveredUntil).toBe(8000);
  });

  it("accrueStageTime: O12 handles backward time jump when clockCoveredUntil > to", () => {
    const p0: Progress = { ...emptyProgress(), clockCoveredUntil: 10000 };
    // Clock moved back to 5000, fromMs is 2000:
    const p1 = accrueStageTime(p0, levelStage, 2000, "1970-01-01T00:00:05.000Z");
    expect(p1.clockCoveredUntil).toBe(5000);
    expect(p1.chapters["vuong-quoc-mau"].pendingMs?.[1]).toBe(3000);
  });

  describe("formatClock & formatHms boundary tests", () => {
    it("formatClock: 0 ms -> 00:00", () => {
      expect(formatClock(0)).toBe("00:00");
    });

    it("formatClock: 59 999 ms -> 00:59", () => {
      expect(formatClock(59999)).toBe("00:59");
    });

    it("formatClock: 3 599 999 ms -> 59:59", () => {
      expect(formatClock(3599999)).toBe("59:59");
    });

    it("formatClock: 3 600 000 ms -> 1:00:00", () => {
      expect(formatClock(3600000)).toBe("1:00:00");
    });

    it("formatClock: over 10 hours (10h 02m 05s) -> 10:02:05", () => {
      const ms = (10 * 3600 + 2 * 60 + 5) * 1000;
      expect(formatClock(ms)).toBe("10:02:05");
    });

    it("formatHms: always includes hours", () => {
      expect(formatHms(0)).toBe("0:00:00");
      expect(formatHms(12 * 60 * 1000 + 34 * 1000)).toBe("0:12:34");
      expect(formatHms(3600000)).toBe("1:00:00");
      const ms = (10 * 3600 + 2 * 60 + 5) * 1000;
      expect(formatHms(ms)).toBe("10:02:05");
    });
  });

  describe("chapterElapsedMs & totalElapsedMs", () => {
    it("computes elapsed time including pending and live", () => {
      let p = emptyProgress();
      p = {
        ...p,
        chapters: {
          ...p.chapters,
          "vuong-quoc-mau": {
            ...p.chapters["vuong-quoc-mau"],
            levels: {
              1: {
                raw: 40,
                max: 40,
                errors: 0,
                hints: 0,
                completedAt: "2026-10-21T00:00:00Z",
                elapsedMs: 12000,
              },
            },
            pendingMs: { 2: 3000 },
          },
        },
        gateElapsedMs: 8000,
        gatePendingMs: 2000,
      };

      expect(chapterElapsedMs(p, "vuong-quoc-mau")).toBe(15000);
      expect(gateElapsedTotalMs(p)).toBe(10000);
      expect(totalElapsedMs(p)).toBe(25000);

      // With live timer on unfinished level 2:
      const live = {
        stage: { kind: "level" as const, chapter: "vuong-quoc-mau" as const, level: 2 },
        sliceFrom: 100000,
      };
      expect(totalElapsedMs(p, live, 105000)).toBe(25000 + 5000);
    });
  });
});
