import { describe, expect, it } from "vitest";
import { resolveStage, type StageInfo } from "./stageRoutes";

const CASES: [string, StageInfo][] = [
  ["/", { route: { kind: "welcome" }, scene: null, tier: "reading", veil: "none" }],
  ["/ban-do", { route: { kind: "map" }, scene: "bien-huyet-tuong", tier: "stage", veil: "moment" }],
  [
    "/vuong-quoc-mau",
    {
      route: { kind: "video", chapter: "vuong-quoc-mau" },
      scene: "vuong-quoc-mau",
      tier: "focus",
      veil: "moment",
    },
  ],
  [
    "/phao-dai-mien-dich/nhiem-vu",
    {
      route: { kind: "brief", chapter: "phao-dai-mien-dich" },
      scene: "phao-dai-mien-dich",
      tier: "focus",
      veil: "moment",
    },
  ],
  [
    "/me-cung-trai-tim/nhiem-vu-3",
    {
      route: { kind: "level", chapter: "me-cung-trai-tim", level: 3 },
      scene: "me-cung-trai-tim",
      tier: "focus",
      veil: "calm",
    },
  ],
  [
    "/phao-dai-mien-dich/nhiem-vu-5",
    {
      route: { kind: "level", chapter: "phao-dai-mien-dich", level: 5 },
      scene: "phao-dai-mien-dich",
      tier: "focus",
      veil: "calm",
    },
  ],
  [
    "/vuong-quoc-mau/phan-thuong",
    {
      route: { kind: "reward", chapter: "vuong-quoc-mau" },
      scene: "vuong-quoc-mau",
      tier: "focus",
      veil: "moment",
    },
  ],
  [
    "/cua-ai-cuoi",
    { route: { kind: "gate" }, scene: "cua-ai-cuoi", tier: "stage", veil: "moment" },
  ],
  ["/kho-bau", { route: { kind: "treasure" }, scene: "kho-bau", tier: "focus", veil: "moment" }],
  [
    "/giay-chung-nhan",
    { route: { kind: "certificate" }, scene: null, tier: "reading", veil: "none" },
  ],
];

const UNKNOWN: StageInfo = { route: null, scene: null, tier: "reading", veil: "none" };

describe("resolveStage", () => {
  it.each(CASES)("%s", (path, expected) => {
    expect(resolveStage(path)).toEqual(expected);
  });

  it("ignores one trailing slash", () => {
    expect(resolveStage("/ban-do/")).toEqual(resolveStage("/ban-do"));
    expect(resolveStage("/vuong-quoc-mau/nhiem-vu-2/")).toEqual(
      resolveStage("/vuong-quoc-mau/nhiem-vu-2"),
    );
  });

  it("ignores query and hash", () => {
    expect(resolveStage("/kho-bau?x=1")).toEqual(resolveStage("/kho-bau"));
    expect(resolveStage("/me-cung-trai-tim/nhiem-vu#top")).toEqual(
      resolveStage("/me-cung-trai-tim/nhiem-vu"),
    );
    expect(resolveStage("/ban-do/?a=b#c")).toEqual(resolveStage("/ban-do"));
  });

  it.each([
    "/abc",
    "/vuong-quoc-mau/abc",
    "/vuong-quoc-mau/nhiem-vu-0",
    "/vuong-quoc-mau/nhiem-vu-4",
    "/vuong-quoc-mau/nhiem-vu-99",
    "/me-cung-trai-tim/nhiem-vu-4",
    "/phao-dai-mien-dich/nhiem-vu-6",
    "/vuong-quoc-mau/nhiem-vu-1/extra",
    "/ban-do/extra",
    "/kho-bau/x",
    "",
    "/Ban-Do",
  ])("unknown path %j has no scene", (path) => {
    expect(resolveStage(path)).toEqual(UNKNOWN);
  });

  it("treats null and undefined as unknown", () => {
    expect(resolveStage(null)).toEqual(UNKNOWN);
    expect(resolveStage(undefined)).toEqual(UNKNOWN);
  });
});
