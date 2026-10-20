import { describe, expect, it } from "vitest";
import type { ChapterSlug } from "@/content/types";
import { emptyProgress, type Progress } from "./progress";
import {
  issueCertificate,
  markVideoWatched,
  recordLevel,
  setPlayer,
  solveGate,
} from "./progressActions";
import { canAccess, firstUnpassedLevel, isChapterUnlocked } from "./progression";

const T = "2026-10-20T05:00:00.000Z";
const O = { raw: 1, max: 1, errors: 0, hints: 0 };

const withPlayer = setPlayer(emptyProgress(), { name: "An", className: "8A1" }, T);
const watchedCh1 = markVideoWatched(withPlayer, "vuong-quoc-mau", T);

function clear(p: Progress, slug: ChapterSlug, n: number): Progress {
  let r = markVideoWatched(p, slug, T);
  for (let i = 1; i <= n; i++) r = recordLevel(r, slug, i, O, T);
  return r;
}
const ch1Cleared = clear(withPlayer, "vuong-quoc-mau", 3);
const allCleared = clear(clear(ch1Cleared, "phao-dai-mien-dich", 5), "me-cung-trai-tim", 3);
const gateSolved = solveGate(allCleared, T);
const certified = issueCertificate(gateSolved, T);

describe("canAccess", () => {
  it("needs a player", () => {
    expect(canAccess(emptyProgress(), { kind: "map" })).toEqual({ ok: false, redirect: "/" });
    expect(canAccess(emptyProgress(), { kind: "certificate" })).toEqual({
      ok: false,
      redirect: "/",
    });
    expect(canAccess(emptyProgress(), { kind: "welcome" })).toEqual({ ok: true });
  });

  it("welcome redirects to the map once a player exists", () => {
    expect(canAccess(withPlayer, { kind: "welcome" })).toEqual({ ok: false, redirect: "/ban-do" });
    expect(canAccess(withPlayer, { kind: "map" })).toEqual({ ok: true });
  });

  it("video needs the chapter unlocked", () => {
    expect(canAccess(withPlayer, { kind: "video", chapter: "vuong-quoc-mau" })).toEqual({
      ok: true,
    });
    expect(canAccess(withPlayer, { kind: "video", chapter: "phao-dai-mien-dich" })).toEqual({
      ok: false,
      redirect: "/ban-do",
    });
    expect(canAccess(ch1Cleared, { kind: "video", chapter: "phao-dai-mien-dich" })).toEqual({
      ok: true,
    });
  });

  it("brief needs the video watched", () => {
    expect(canAccess(withPlayer, { kind: "brief", chapter: "vuong-quoc-mau" })).toEqual({
      ok: false,
      redirect: "/vuong-quoc-mau",
    });
    expect(canAccess(watchedCh1, { kind: "brief", chapter: "vuong-quoc-mau" })).toEqual({
      ok: true,
    });
  });

  it("level needs brief and previous levels", () => {
    expect(canAccess(watchedCh1, { kind: "level", chapter: "vuong-quoc-mau", level: 1 })).toEqual({
      ok: true,
    });
    expect(canAccess(watchedCh1, { kind: "level", chapter: "vuong-quoc-mau", level: 3 })).toEqual({
      ok: false,
      redirect: "/vuong-quoc-mau/nhiem-vu-1",
    });
    const l1 = recordLevel(watchedCh1, "vuong-quoc-mau", 1, O, T);
    expect(canAccess(l1, { kind: "level", chapter: "vuong-quoc-mau", level: 3 })).toEqual({
      ok: false,
      redirect: "/vuong-quoc-mau/nhiem-vu-2",
    });
    expect(canAccess(l1, { kind: "level", chapter: "vuong-quoc-mau", level: 2 })).toEqual({
      ok: true,
    });
    expect(canAccess(withPlayer, { kind: "level", chapter: "vuong-quoc-mau", level: 1 })).toEqual({
      ok: false,
      redirect: "/vuong-quoc-mau",
    });
  });

  it("reward needs the chapter cleared", () => {
    expect(canAccess(watchedCh1, { kind: "reward", chapter: "vuong-quoc-mau" })).toEqual({
      ok: false,
      redirect: "/vuong-quoc-mau/nhiem-vu-1",
    });
    expect(canAccess(ch1Cleared, { kind: "reward", chapter: "vuong-quoc-mau" })).toEqual({
      ok: true,
    });
  });

  it("gate / treasure / certificate", () => {
    expect(canAccess(withPlayer, { kind: "gate" })).toEqual({ ok: false, redirect: "/ban-do" });
    expect(canAccess(ch1Cleared, { kind: "gate" })).toEqual({ ok: false, redirect: "/ban-do" });
    expect(canAccess(allCleared, { kind: "gate" })).toEqual({ ok: true });
    expect(canAccess(allCleared, { kind: "treasure" })).toEqual({
      ok: false,
      redirect: "/cua-ai-cuoi",
    });
    expect(canAccess(gateSolved, { kind: "treasure" })).toEqual({ ok: true });
    expect(canAccess(gateSolved, { kind: "certificate" })).toEqual({
      ok: false,
      redirect: "/kho-bau",
    });
    expect(canAccess(allCleared, { kind: "certificate" })).toEqual({
      ok: false,
      redirect: "/ban-do",
    });
    expect(canAccess(certified, { kind: "certificate" })).toEqual({ ok: true });
  });
});

describe("helpers", () => {
  it("firstUnpassedLevel", () => {
    expect(firstUnpassedLevel(withPlayer, "vuong-quoc-mau")).toBe(1);
    expect(
      firstUnpassedLevel(recordLevel(watchedCh1, "vuong-quoc-mau", 1, O, T), "vuong-quoc-mau"),
    ).toBe(2);
    expect(firstUnpassedLevel(ch1Cleared, "vuong-quoc-mau")).toBeNull();
  });

  it("isChapterUnlocked", () => {
    expect(isChapterUnlocked(withPlayer, "vuong-quoc-mau")).toBe(true);
    expect(isChapterUnlocked(withPlayer, "phao-dai-mien-dich")).toBe(false);
    expect(isChapterUnlocked(ch1Cleared, "phao-dai-mien-dich")).toBe(true);
    expect(isChapterUnlocked(ch1Cleared, "me-cung-trai-tim")).toBe(false);
  });
});
