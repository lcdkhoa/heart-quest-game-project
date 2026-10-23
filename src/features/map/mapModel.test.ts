import { describe, expect, it } from "vitest";
import { CHAPTERS } from "@/content/chapters";
import type { Progress } from "@/domain/progress";
import { emptyProgress } from "@/domain/progress";
import { canAccess } from "@/domain/progression";
import {
  buildBeadModel,
  buildMapModel,
  lastBeadWaypoint,
  milestone,
  restingWaypoint,
  restingWaypointFor,
} from "./mapModel";

function makePlayerProgress(overrides?: Partial<Progress>): Progress {
  const base = emptyProgress();
  return {
    ...base,
    player: { name: "Thí sinh", className: "8A1" },
    ...overrides,
  };
}

describe("mapModel", () => {
  it("computes longest prefix milestone", () => {
    const p0 = makePlayerProgress();
    expect(milestone(p0)).toBe(0);

    const p1 = makePlayerProgress({
      chapters: {
        ...p0.chapters,
        "vuong-quoc-mau": { ...p0.chapters["vuong-quoc-mau"], clearedAt: "2026-10-21T08:00:00Z" },
      },
    });
    expect(milestone(p1)).toBe(1);

    // Corrupted state: ch2 cleared but ch1 NOT cleared -> milestone must still be 0!
    const pCorrupt = makePlayerProgress({
      chapters: {
        ...p0.chapters,
        "phao-dai-mien-dich": {
          ...p0.chapters["phao-dai-mien-dich"],
          clearedAt: "2026-10-21T08:00:00Z",
        },
      },
    });
    expect(milestone(pCorrupt)).toBe(0);

    const p2 = makePlayerProgress({
      chapters: {
        ...p1.chapters,
        "phao-dai-mien-dich": {
          ...p1.chapters["phao-dai-mien-dich"],
          clearedAt: "2026-10-21T08:00:00Z",
        },
      },
    });
    expect(milestone(p2)).toBe(2);

    const p3 = makePlayerProgress({
      chapters: {
        ...p2.chapters,
        "me-cung-trai-tim": {
          ...p2.chapters["me-cung-trai-tim"],
          clearedAt: "2026-10-21T08:00:00Z",
        },
      },
    });
    expect(milestone(p3)).toBe(3);

    const p4 = makePlayerProgress({
      ...p3,
      gateSolvedAt: "2026-10-21T08:30:00Z",
    });
    expect(milestone(p4)).toBe(4);

    const p5 = makePlayerProgress({
      ...p4,
      certificateIssuedAt: "2026-10-21T08:35:00Z",
    });
    expect(milestone(p5)).toBe(5);
  });

  it("maps milestone to resting waypoint index", () => {
    expect(restingWaypoint(0)).toBe(0);
    expect(restingWaypoint(1)).toBe(4);
    expect(restingWaypoint(2)).toBe(10);
    expect(restingWaypoint(3)).toBe(14);
    expect(restingWaypoint(4)).toBe(17);
    expect(restingWaypoint(5)).toBe(17);
  });

  it("rests Hồng Hồng on the furthest passed level bead of the current chapter", () => {
    const level = { raw: 10, max: 10, errors: 0, hints: 0, completedAt: "2026-10-21T08:00:00Z" };
    const p0 = makePlayerProgress();
    expect(restingWaypointFor(p0, 0)).toBe(0);

    const ch1Two = makePlayerProgress({
      chapters: {
        ...p0.chapters,
        "vuong-quoc-mau": { ...p0.chapters["vuong-quoc-mau"], levels: { 1: level, 2: level } },
      },
    });
    expect(restingWaypointFor(ch1Two, 0)).toBe(2);

    const ch2Four = makePlayerProgress({
      chapters: {
        ...p0.chapters,
        "vuong-quoc-mau": { ...p0.chapters["vuong-quoc-mau"], clearedAt: "2026-10-21T08:00:00Z" },
        "phao-dai-mien-dich": { ...p0.chapters["phao-dai-mien-dich"], levels: { 4: level } },
      },
    });
    expect(restingWaypointFor(ch2Four, 1)).toBe(8);

    // Past the chapters the node rules (gate, treasure)
    expect(restingWaypointFor(p0, 3)).toBe(restingWaypoint(3));
  });

  it("opens passed beads and the next level bead, keeps the rest locked", () => {
    const level = { raw: 30, max: 40, errors: 0, hints: 0, completedAt: "2026-10-21T08:00:00Z" };
    const p0 = makePlayerProgress();
    const fresh = buildBeadModel(p0);
    expect(fresh).toHaveLength(11);
    expect(fresh.map((b) => b.waypoint)).toEqual([1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13]);
    // Video not watched yet: the first bead sends the player to the video
    expect(fresh[0]).toMatchObject({
      state: "ready",
      href: "/vuong-quoc-mau",
      status: "Xem video để mở",
    });
    expect(fresh[1]).toMatchObject({
      state: "locked",
      href: null,
      lockedSay: "Qua nhiệm vụ 1 trước nhé!",
    });
    expect(fresh[3]).toMatchObject({
      state: "locked",
      lockedSay: "Mình phải qua Vương quốc Máu trước đã!",
    });

    const watchedOne = makePlayerProgress({
      chapters: {
        ...p0.chapters,
        "vuong-quoc-mau": {
          ...p0.chapters["vuong-quoc-mau"],
          videoWatchedAt: "2026-10-21T08:00:00Z",
          levels: { 1: level },
        },
      },
    });
    const beads = buildBeadModel(watchedOne);
    expect(beads[0]).toMatchObject({
      state: "passed",
      href: "/vuong-quoc-mau/nhiem-vu-1",
      status: "30/40 điểm",
      done: true,
    });
    expect(beads[1]).toMatchObject({ state: "ready", href: "/vuong-quoc-mau/nhiem-vu-2" });
    expect(beads[2].state).toBe("locked");
    expect(beads[0].ariaLabel).toContain("Đã qua, 30/40 điểm");

    // Every bead href to a level route passes the route guard
    for (const b of beads) {
      if (b.href?.includes("/nhiem-vu-")) {
        expect(
          canAccess(watchedOne, { kind: "level", chapter: b.chapter, level: b.level }).ok,
        ).toBe(true);
      }
    }
  });

  it("keeps beads of a chapter still under fog locked during the reveal", () => {
    const p = makePlayerProgress({
      chapters: {
        ...emptyProgress().chapters,
        "vuong-quoc-mau": {
          ...emptyProgress().chapters["vuong-quoc-mau"],
          clearedAt: "2026-10-21T08:00:00Z",
        },
      },
    });
    expect(buildBeadModel(p)[3].state).toBe("ready");
    expect(buildBeadModel(p, 0)[3].state).toBe("locked");
  });

  it("maps a chapter milestone to its last level bead", () => {
    expect(lastBeadWaypoint(0)).toBe(3);
    expect(lastBeadWaypoint(1)).toBe(9);
    expect(lastBeadWaypoint(2)).toBe(13);
    expect(lastBeadWaypoint(3)).toBeNull();
  });

  describe("6 baseline fixtures", () => {
    it("Fixture 1: fresh player", () => {
      const p = makePlayerProgress();
      const nodes = buildMapModel(p);
      expect(nodes.length).toBe(5);

      // Ch1 current, video unwatched
      const n1 = nodes[0];
      expect(n1.id).toBe("vuong-quoc-mau");
      expect(n1.state).toBe("current");
      expect(n1.href).toBe("/vuong-quoc-mau");
      expect(n1.status).toBe("Đang chờ bạn");
      expect(n1.hint).toBe("Bấm để xem video mở đầu");
      expect(n1.actionLabel).toBe("Vào chương");
      expect(n1.lockedSay).toBeNull();
      expect(n1.ariaLabel).toBe("Chương 1: Vương quốc Máu. Đang chờ bạn. Bấm để xem video mở đầu.");

      // Ch2 locked
      const n2 = nodes[1];
      expect(n2.id).toBe("phao-dai-mien-dich");
      expect(n2.state).toBe("locked");
      expect(n2.href).toBeNull();
      expect(n2.status).toBe("Chưa mở khóa");
      expect(n2.hint).toBe("Hoàn thành Vương quốc Máu để mở khóa");
      expect(n2.actionLabel).toBeNull();
      expect(n2.lockedSay).toBe("Mình phải qua Vương quốc Máu trước đã!");

      // Ch3 locked
      const n3 = nodes[2];
      expect(n3.id).toBe("me-cung-trai-tim");
      expect(n3.state).toBe("locked");
      expect(n3.lockedSay).toBe("Mình phải qua Pháo đài Miễn dịch trước đã!");

      // Gate locked
      const ng = nodes[3];
      expect(ng.id).toBe("gate");
      expect(ng.state).toBe("locked");
      expect(ng.href).toBeNull();
      expect(ng.status).toBe("Cần đủ 3 bảo vật");
      expect(ng.hint).toBe("Còn 3 bảo vật nữa");
      expect(ng.lockedSay).toBe("Cần đủ ba bảo vật mới mở được cửa ải này.");

      // Treasure locked
      const nt = nodes[4];
      expect(nt.id).toBe("treasure");
      expect(nt.state).toBe("locked");
      expect(nt.href).toBeNull();
      expect(nt.status).toBe("Chưa mở khóa");
      expect(nt.hint).toBe("Vượt Cửa ải cuối để mở rương");
      expect(nt.lockedSay).toBe("Rương kho báu nằm sau Cửa ải cuối đó!");
    });

    it("Fixture 2: chapter 1 cleared", () => {
      const base = makePlayerProgress();
      const p: Progress = {
        ...base,
        chapters: {
          ...base.chapters,
          "vuong-quoc-mau": {
            ...base.chapters["vuong-quoc-mau"],
            videoWatchedAt: "2026-10-21T08:00:00Z",
            clearedAt: "2026-10-21T08:15:00Z",
            levels: {
              1: { raw: 40, max: 40, errors: 0, hints: 0, completedAt: "2026-10-21T08:05:00Z" },
              2: { raw: 15, max: 15, errors: 0, hints: 0, completedAt: "2026-10-21T08:10:00Z" },
              3: { raw: 20, max: 20, errors: 0, hints: 0, completedAt: "2026-10-21T08:15:00Z" },
            },
          },
        },
      };
      const nodes = buildMapModel(p);

      expect(nodes[0].state).toBe("cleared");
      expect(nodes[0].href).toBe("/vuong-quoc-mau");
      expect(nodes[0].status).toBe("Đã giải cứu, 100 / 100 điểm");
      expect(nodes[0].hint).toBe("Bấm để chơi lại và cải thiện điểm");
      expect(nodes[0].actionLabel).toBe("Chơi lại");

      expect(nodes[1].state).toBe("current");
      expect(nodes[1].href).toBe("/phao-dai-mien-dich");
      expect(nodes[1].status).toBe("Đang chờ bạn");
      expect(nodes[1].hint).toBe("Bấm để xem video mở đầu");

      expect(nodes[3].hint).toBe("Còn 2 bảo vật nữa");
    });

    it("Fixture 3: ch1 + ch2 cleared", () => {
      const base = makePlayerProgress();
      const p: Progress = {
        ...base,
        chapters: {
          ...base.chapters,
          "vuong-quoc-mau": {
            ...base.chapters["vuong-quoc-mau"],
            clearedAt: "2026-10-21T08:15:00Z",
            levels: { 1: { raw: 40, max: 40, errors: 0, hints: 0, completedAt: "..." } },
          },
          "phao-dai-mien-dich": {
            ...base.chapters["phao-dai-mien-dich"],
            clearedAt: "2026-10-21T08:30:00Z",
            levels: { 1: { raw: 100, max: 100, errors: 0, hints: 0, completedAt: "..." } },
          },
        },
      };
      const nodes = buildMapModel(p);
      expect(nodes[0].state).toBe("cleared");
      expect(nodes[1].state).toBe("cleared");
      expect(nodes[2].state).toBe("current");
      expect(nodes[3].hint).toBe("Còn 1 bảo vật nữa");
    });

    it("Fixture 4: all 3 chapters cleared (gate ready)", () => {
      const base = makePlayerProgress();
      const p: Progress = {
        ...base,
        chapters: {
          "vuong-quoc-mau": {
            ...base.chapters["vuong-quoc-mau"],
            clearedAt: "2026-10-21T08:15:00Z",
          },
          "phao-dai-mien-dich": {
            ...base.chapters["phao-dai-mien-dich"],
            clearedAt: "2026-10-21T08:30:00Z",
          },
          "me-cung-trai-tim": {
            ...base.chapters["me-cung-trai-tim"],
            clearedAt: "2026-10-21T08:45:00Z",
          },
        },
      };
      const nodes = buildMapModel(p);
      expect(nodes[3].state).toBe("current");
      expect(nodes[3].href).toBe("/cua-ai-cuoi");
      expect(nodes[3].status).toBe("Đã sẵn sàng");
      expect(nodes[3].hint).toBe("Bấm để vào Cửa ải cuối");
      expect(nodes[3].actionLabel).toBe("Vào cửa ải");
      expect(nodes[4].state).toBe("locked");
    });

    it("Fixture 5: gate solved (treasure ready)", () => {
      const base = makePlayerProgress();
      const p: Progress = {
        ...base,
        chapters: {
          "vuong-quoc-mau": {
            ...base.chapters["vuong-quoc-mau"],
            clearedAt: "2026-10-21T08:15:00Z",
          },
          "phao-dai-mien-dich": {
            ...base.chapters["phao-dai-mien-dich"],
            clearedAt: "2026-10-21T08:30:00Z",
          },
          "me-cung-trai-tim": {
            ...base.chapters["me-cung-trai-tim"],
            clearedAt: "2026-10-21T08:45:00Z",
          },
        },
        gateSolvedAt: "2026-10-21T09:00:00Z",
      };
      const nodes = buildMapModel(p);
      expect(nodes[3].state).toBe("cleared");
      expect(nodes[3].href).toBe("/cua-ai-cuoi");
      expect(nodes[3].status).toBe("Đã giải mã");
      expect(nodes[3].hint).toBe("Bấm để xem lại cửa ải");
      expect(nodes[3].actionLabel).toBe("Xem lại");

      expect(nodes[4].state).toBe("current");
      expect(nodes[4].href).toBe("/kho-bau");
      expect(nodes[4].status).toBe("Rương đang chờ bạn");
      expect(nodes[4].hint).toBe("Bấm để mở rương");
      expect(nodes[4].actionLabel).toBe("Mở kho báu");
    });

    it("Fixture 6: certificate issued", () => {
      const base = makePlayerProgress();
      const p: Progress = {
        ...base,
        chapters: {
          "vuong-quoc-mau": {
            ...base.chapters["vuong-quoc-mau"],
            clearedAt: "2026-10-21T08:15:00Z",
          },
          "phao-dai-mien-dich": {
            ...base.chapters["phao-dai-mien-dich"],
            clearedAt: "2026-10-21T08:30:00Z",
          },
          "me-cung-trai-tim": {
            ...base.chapters["me-cung-trai-tim"],
            clearedAt: "2026-10-21T08:45:00Z",
          },
        },
        gateSolvedAt: "2026-10-21T09:00:00Z",
        certificateIssuedAt: "2026-10-21T09:05:00Z",
      };
      const nodes = buildMapModel(p);
      expect(nodes[4].state).toBe("cleared");
      expect(nodes[4].href).toBe("/giay-chung-nhan");
      expect(nodes[4].status).toBe("Đã nhận giấy chứng nhận");
      expect(nodes[4].hint).toBe("Bấm để xem giấy chứng nhận");
      expect(nodes[4].actionLabel).toBe("Xem giấy chứng nhận");

      // While the map is still revealing up to milestone 3 or 4, the chest is not shown as opened yet
      expect(buildMapModel(p, 3)[4].state).toBe("locked");
      expect(buildMapModel(p, 4)[4].state).toBe("current");
      expect(buildMapModel(p, 5)[4].state).toBe("cleared");
    });

    it("distinguishes current chapter hint by video watched and levels passed", () => {
      const base = makePlayerProgress();
      // Case 1: video watched, 0 levels passed
      const pWatched = {
        ...base,
        chapters: {
          ...base.chapters,
          "vuong-quoc-mau": {
            ...base.chapters["vuong-quoc-mau"],
            videoWatchedAt: "2026-10-21T08:00:00Z",
          },
        },
      };
      const nodesWatched = buildMapModel(pWatched);
      expect(nodesWatched[0].hint).toBe("Bấm để bước vào nhiệm vụ");

      // Case 2: video watched, 1 level passed
      const pLevels = {
        ...base,
        chapters: {
          ...base.chapters,
          "vuong-quoc-mau": {
            ...base.chapters["vuong-quoc-mau"],
            videoWatchedAt: "2026-10-21T08:00:00Z",
            levels: { 1: { raw: 40, max: 40, errors: 0, hints: 0, completedAt: "..." } },
          },
        },
      };
      const nodesLevels = buildMapModel(pLevels);
      expect(nodesLevels[0].status).toBe("Đã qua 1 / 3 nhiệm vụ");
      expect(nodesLevels[0].hint).toBe("Bấm để chơi tiếp");
    });
  });

  it("satisfies open ⇔ canAccess invariant across all 32 flag combinations", () => {
    // 5 boolean flags: ch1Cleared, ch2Cleared, ch3Cleared, gateSolved, certIssued
    for (let mask = 0; mask < 32; mask++) {
      const ch1Cleared = Boolean(mask & 1);
      const ch2Cleared = Boolean(mask & 2);
      const ch3Cleared = Boolean(mask & 4);
      const gateSolved = Boolean(mask & 8);
      const certIssued = Boolean(mask & 16);

      const p: Progress = {
        ...makePlayerProgress(),
        chapters: {
          "vuong-quoc-mau": {
            videoWatchedAt: ch1Cleared ? "2026-10-21T08:00:00Z" : null,
            clearedAt: ch1Cleared ? "2026-10-21T08:15:00Z" : null,
            levels: {},
          },
          "phao-dai-mien-dich": {
            videoWatchedAt: ch2Cleared ? "2026-10-21T08:00:00Z" : null,
            clearedAt: ch2Cleared ? "2026-10-21T08:15:00Z" : null,
            levels: {},
          },
          "me-cung-trai-tim": {
            videoWatchedAt: ch3Cleared ? "2026-10-21T08:00:00Z" : null,
            clearedAt: ch3Cleared ? "2026-10-21T08:15:00Z" : null,
            levels: {},
          },
        },
        gateSolvedAt: gateSolved ? "2026-10-21T09:00:00Z" : null,
        certificateIssuedAt: certIssued ? "2026-10-21T09:05:00Z" : null,
      };

      const nodes = buildMapModel(p);

      // Chapter nodes
      for (let i = 0; i < CHAPTERS.length; i++) {
        const node = nodes[i];
        const chapter = CHAPTERS[i];
        const accessible = canAccess(p, { kind: "video", chapter: chapter.slug }).ok;
        if (node.state === "locked") {
          expect(accessible).toBe(false);
          expect(node.href).toBeNull();
        } else {
          expect(accessible).toBe(true);
          expect(node.href).toBe(`/${chapter.slug}`);
        }
      }

      // Gate node
      const gateNode = nodes[3];
      const gateAccessible = canAccess(p, { kind: "gate" }).ok;
      if (gateNode.state === "locked") {
        expect(gateAccessible).toBe(false);
        expect(gateNode.href).toBeNull();
      } else {
        expect(gateAccessible).toBe(true);
        expect(gateNode.href).toBe("/cua-ai-cuoi");
      }

      // Treasure node
      const trNode = nodes[4];
      if (trNode.state === "locked") {
        expect(canAccess(p, { kind: "treasure" }).ok).toBe(false);
        expect(canAccess(p, { kind: "certificate" }).ok).toBe(false);
        expect(trNode.href).toBeNull();
      } else if (trNode.state === "current") {
        expect(canAccess(p, { kind: "treasure" }).ok).toBe(true);
        expect(trNode.href).toBe("/kho-bau");
      } else {
        expect(canAccess(p, { kind: "certificate" }).ok).toBe(true);
        expect(trNode.href).toBe("/giay-chung-nhan");
      }
    }
  });
});
