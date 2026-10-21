import { describe, expect, it } from "vitest";
import { emptyProgress } from "./progress";
import {
  issueCertificate,
  markVideoWatched,
  recordLevel,
  setPlayer,
  solveGate,
} from "./progressActions";

const T = "2026-10-20T05:00:00.000Z";
const T1 = "2026-10-20T05:01:00.000Z";
const T2 = "2026-10-20T05:02:00.000Z";
const T3 = "2026-10-20T05:03:00.000Z";

const p0 = setPlayer(emptyProgress(), { name: "An", className: "8A1" }, T);

describe("recordLevel", () => {
  it("keeps the best raw attempt including its errors/hints; ties keep the old one", () => {
    const a = recordLevel(p0, "vuong-quoc-mau", 1, { raw: 40, max: 40, errors: 1, hints: 0 }, T1);
    const b = recordLevel(a, "vuong-quoc-mau", 1, { raw: 30, max: 40, errors: 0, hints: 2 }, T2);
    expect(b.chapters["vuong-quoc-mau"].levels[1]).toMatchObject({
      raw: 40,
      errors: 1,
      hints: 0,
      completedAt: T1,
    });
    const c = recordLevel(a, "vuong-quoc-mau", 1, { raw: 40, max: 40, errors: 0, hints: 0 }, T2);
    expect(c.chapters["vuong-quoc-mau"].levels[1]).toMatchObject({ errors: 1, completedAt: T1 });
  });

  it("replaces with a strictly better attempt", () => {
    const a = recordLevel(p0, "vuong-quoc-mau", 1, { raw: 20, max: 40, errors: 3, hints: 1 }, T1);
    const b = recordLevel(a, "vuong-quoc-mau", 1, { raw: 35, max: 40, errors: 1, hints: 0 }, T2);
    expect(b.chapters["vuong-quoc-mau"].levels[1]).toMatchObject({
      raw: 35,
      errors: 1,
      completedAt: T2,
    });
  });

  it("sets clearedAt once when all levels have results", () => {
    let p = recordLevel(p0, "vuong-quoc-mau", 1, { raw: 40, max: 40, errors: 0, hints: 0 }, T1);
    p = recordLevel(p, "vuong-quoc-mau", 2, { raw: 15, max: 15, errors: 0, hints: 0 }, T1);
    expect(p.chapters["vuong-quoc-mau"].clearedAt).toBeNull();
    p = recordLevel(p, "vuong-quoc-mau", 3, { raw: 10, max: 20, errors: 0, hints: 0 }, T2);
    expect(p.chapters["vuong-quoc-mau"].clearedAt).toBe(T2);
    p = recordLevel(p, "vuong-quoc-mau", 3, { raw: 20, max: 20, errors: 0, hints: 0 }, T3);
    expect(p.chapters["vuong-quoc-mau"].clearedAt).toBe(T2);
  });

  it("does not mutate its input", () => {
    const before = JSON.stringify(p0);
    recordLevel(p0, "vuong-quoc-mau", 1, { raw: 40, max: 40, errors: 0, hints: 0 }, T1);
    expect(JSON.stringify(p0)).toBe(before);
  });
});

describe("timestamps keep the first value", () => {
  it("markVideoWatched", () => {
    const a = markVideoWatched(p0, "vuong-quoc-mau", T1);
    const b = markVideoWatched(a, "vuong-quoc-mau", T2);
    expect(b.chapters["vuong-quoc-mau"].videoWatchedAt).toBe(T1);
    expect(p0.chapters["vuong-quoc-mau"].videoWatchedAt).toBeNull();
  });

  it("solveGate", () => {
    expect(solveGate(solveGate(p0, T1), T2).gateSolvedAt).toBe(T1);
  });

  it("issueCertificate", () => {
    expect(issueCertificate(issueCertificate(p0, T1), T2).certificateIssuedAt).toBe(T1);
  });
});

describe("setPlayer", () => {
  const withProgress = markVideoWatched(p0, "vuong-quoc-mau", T1);

  it("sets the player when there was none", () => {
    expect(p0.player).toEqual({ name: "An", className: "8A1" });
  });

  it("different name resets progress", () => {
    const r = setPlayer(withProgress, { name: "Khác", className: "8A1" }, T);
    expect(r.chapters).toEqual(emptyProgress().chapters);
    expect(r.player).toEqual({ name: "Khác", className: "8A1" });
  });

  it("same name, different class keeps progress", () => {
    const r = setPlayer(withProgress, { name: "An", className: "8A2" }, T);
    expect(r.chapters).toEqual(withProgress.chapters);
    expect(r.player).toEqual({ name: "An", className: "8A2" });
  });

  it("compares names after normalization", () => {
    const nfd = setPlayer(p0, { name: "Nguye\u0302\u0303n An", className: "" }, T);
    const r = setPlayer(
      markVideoWatched(nfd, "vuong-quoc-mau", T1),
      { name: "Nguyễn  An", className: "9" },
      T,
    );
    expect(r.chapters["vuong-quoc-mau"].videoWatchedAt).toBe(T1);
  });
});

describe("race clock integration in progressActions", () => {
  it("AC-A2: recordLevel first time finalizes pendingMs into elapsedMs and removes pendingMs", () => {
    let p = p0;
    p = {
      ...p,
      chapters: {
        ...p.chapters,
        "vuong-quoc-mau": {
          ...p.chapters["vuong-quoc-mau"],
          pendingMs: { 1: 15000 },
        },
      },
    };
    const res = recordLevel(p, "vuong-quoc-mau", 1, { raw: 38, max: 40, errors: 0, hints: 0 }, T1);
    expect(res.chapters["vuong-quoc-mau"].levels[1]?.elapsedMs).toBe(15000);
    expect(res.chapters["vuong-quoc-mau"].pendingMs?.[1]).toBeUndefined();
  });

  it("AC-A3: recordLevel on replay keeps old elapsedMs even if raw score is higher", () => {
    const p = recordLevel(
      p0,
      "vuong-quoc-mau",
      1,
      { raw: 20, max: 40, errors: 2, hints: 0, elapsedMs: 12000 },
      T1,
    );
    expect(p.chapters["vuong-quoc-mau"].levels[1]?.elapsedMs).toBe(12000);

    const replay = recordLevel(
      p,
      "vuong-quoc-mau",
      1,
      { raw: 40, max: 40, errors: 0, hints: 0 },
      T2,
    );
    expect(replay.chapters["vuong-quoc-mau"].levels[1]?.raw).toBe(40);
    expect(replay.chapters["vuong-quoc-mau"].levels[1]?.elapsedMs).toBe(12000);
  });

  it("AC-A6: recordLevel with fromMs accrues final slice before locking", () => {
    const p = p0;
    // fromMs is 10s before T1:
    const fromMs = Date.parse(T1) - 10000;
    const res = recordLevel(
      p,
      "vuong-quoc-mau",
      1,
      { raw: 40, max: 40, errors: 0, hints: 0 },
      T1,
      fromMs,
    );
    expect(res.chapters["vuong-quoc-mau"].levels[1]?.elapsedMs).toBe(10000);
    expect(res.chapters["vuong-quoc-mau"].pendingMs?.[1]).toBeUndefined();
  });

  it("AC-A6: solveGate with fromMs accrues final slice and finalizes gateElapsedMs", () => {
    let p = p0;
    p = { ...p, gatePendingMs: 5000, clockCoveredUntil: Date.parse(T1) };
    const fromMs = Date.parse(T1);
    const res = solveGate(p, T2, fromMs);
    // T1 to T2 is 60 000 ms, plus previous 5000 ms = 65 000 ms
    expect(res.gateElapsedMs).toBe(65000);
    expect(res.gatePendingMs).toBe(0);
    expect(res.gateSolvedAt).toBe(T2);
  });
});
