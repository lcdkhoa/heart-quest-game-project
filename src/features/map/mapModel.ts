import { CHAPTERS } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import type { Progress } from "@/domain/progress";
import { isChapterUnlocked } from "@/domain/progression";
import { chapterScore, clearedCount } from "@/domain/scoring";

export type MapNodeKind = "chapter" | "gate" | "treasure";
export type MapNodeState = "locked" | "current" | "cleared";

export interface MapNode {
  id: string; // chapter slug | "gate" | "treasure"
  kind: MapNodeKind;
  state: MapNodeState;
  href: string | null; // null when locked
  title: string;
  kicker: string;
  label: string;
  plate: string;
  plateSub: string | null;
  status: string;
  hint: string;
  actionLabel: string | null; // touch-sheet button
  ariaLabel: string;
  lockedSay: string | null; // Hồng Hồng line when a locked node is pressed
  score: number | null;
  levelsPassed: number;
  levelCount: number;
  waypoint: number; // index into the waypoint list
}

const CHAPTER_WAYPOINTS: Record<string, number> = {
  "vuong-quoc-mau": 0,
  "phao-dai-mien-dich": 4,
  "me-cung-trai-tim": 10,
};

const GATE_WAYPOINT = 14;
const TREASURE_WAYPOINT = 17;

const RESTING_WAYPOINTS = [0, 4, 10, 14, 17, 17] as const;

export function milestone(p: Progress): 0 | 1 | 2 | 3 | 4 | 5 {
  if (p.chapters["vuong-quoc-mau"].clearedAt === null) return 0;
  if (p.chapters["phao-dai-mien-dich"].clearedAt === null) return 1;
  if (p.chapters["me-cung-trai-tim"].clearedAt === null) return 2;
  if (p.gateSolvedAt === null) return 3;
  if (p.certificateIssuedAt === null) return 4;
  return 5;
}

export function restingWaypoint(m: number): number {
  const idx = Math.max(0, Math.min(5, Math.floor(m)));
  return RESTING_WAYPOINTS[idx];
}

/** Waypoint of the last level bead of chapter `m` (0-based), or null past the chapters. */
export function lastBeadWaypoint(m: number): number | null {
  const ch = CHAPTERS[m];
  return ch ? CHAPTER_WAYPOINTS[ch.slug] + ch.levels.length : null;
}

/**
 * Where Hồng Hồng rests for progress `p` at milestone `m`: on the bead of the
 * furthest level passed in the current chapter, otherwise on the milestone's node.
 */
export function restingWaypointFor(p: Progress, m: number): number {
  const base = restingWaypoint(m);
  const ch = CHAPTERS[m];
  if (!ch) return base;
  const levels = p.chapters[ch.slug].levels;
  const passed = ch.levels.reduce((best, _, i) => (levels[i + 1] !== undefined ? i + 1 : best), 0);
  return passed > 0 ? CHAPTER_WAYPOINTS[ch.slug] + passed : base;
}

export function buildMapModel(p: Progress, revealedMilestone?: number): MapNode[] {
  const nodes: MapNode[] = [];

  // 1. Chapter nodes
  for (let i = 0; i < CHAPTERS.length; i++) {
    const ch = CHAPTERS[i];
    const prevChapter = i > 0 ? CHAPTERS[i - 1] : null;
    const unlocked =
      isChapterUnlocked(p, ch.slug) && (revealedMilestone === undefined || revealedMilestone >= i);
    const cleared = p.chapters[ch.slug].clearedAt !== null;
    const levelsPassed = ch.levels.filter(
      (l) => p.chapters[ch.slug].levels[l.index] !== undefined,
    ).length;

    let state: MapNodeState;
    let href: string | null = null;
    let status: string;
    let hint: string;
    let actionLabel: string | null = null;
    let lockedSay: string | null = null;
    let score: number | null = null;

    if (!unlocked) {
      state = "locked";
      href = null;
      status = "Chưa mở khóa";
      hint = prevChapter ? `Hoàn thành ${prevChapter.mapName} để mở khóa` : "Chưa mở khóa";
      actionLabel = null;
      lockedSay = prevChapter ? `Mình phải qua ${prevChapter.mapName} trước đã!` : null;
    } else if (cleared) {
      state = "cleared";
      href = `/${ch.slug}`;
      score = chapterScore(p, ch.slug);
      status = `Đã giải cứu, ${score} / 100 điểm`;
      hint = "Bấm để chơi lại và cải thiện điểm";
      actionLabel = "Chơi lại";
    } else {
      state = "current";
      href = `/${ch.slug}`;
      actionLabel = "Vào chương";

      if (!p.chapters[ch.slug].videoWatchedAt) {
        status = "Đang chờ bạn";
        hint = "Bấm để xem video mở đầu";
      } else if (levelsPassed === 0) {
        status = "Đang chờ bạn";
        hint = "Bấm để bước vào nhiệm vụ";
      } else {
        status = `Đã qua ${levelsPassed} / ${ch.levels.length} nhiệm vụ`;
        hint = "Bấm để chơi tiếp";
      }
    }

    const kicker = `Chương ${ch.order}, ${ch.levels.length} nhiệm vụ`;
    const title = ch.mapName;
    const label = ch.mapLabel;
    const plate = ch.mapName;
    const plateSub = `Chương ${ch.order}`;
    const ariaLabel = `Chương ${ch.order}: ${title}. ${status}. ${hint}.`;

    nodes.push({
      id: ch.slug,
      kind: "chapter",
      state,
      href,
      title,
      kicker,
      label,
      plate,
      plateSub,
      status,
      hint,
      actionLabel,
      ariaLabel,
      lockedSay,
      score,
      levelsPassed,
      levelCount: ch.levels.length,
      waypoint: CHAPTER_WAYPOINTS[ch.slug],
    });
  }

  // 2. Gate node
  const allChaptersCleared =
    CHAPTERS.every((c) => p.chapters[c.slug].clearedAt !== null) &&
    (revealedMilestone === undefined || revealedMilestone >= 3);
  const gateSolved =
    p.gateSolvedAt !== null && (revealedMilestone === undefined || revealedMilestone >= 4);

  let gateState: MapNodeState;
  let gateHref: string | null = null;
  let gateStatus: string;
  let gateHint: string;
  let gateActionLabel: string | null = null;
  let gateLockedSay: string | null = null;

  if (!allChaptersCleared) {
    gateState = "locked";
    gateHref = null;
    gateStatus = "Cần đủ 3 bảo vật";
    gateHint = `Còn ${3 - clearedCount(p)} bảo vật nữa`;
    gateActionLabel = null;
    gateLockedSay = "Cần đủ ba bảo vật mới mở được cửa ải này.";
  } else if (gateSolved) {
    gateState = "cleared";
    gateHref = "/cua-ai-cuoi";
    gateStatus = "Đã giải mã";
    gateHint = "Bấm để xem lại cửa ải";
    gateActionLabel = "Xem lại";
  } else {
    gateState = "current";
    gateHref = "/cua-ai-cuoi";
    gateStatus = "Đã sẵn sàng";
    gateHint = "Bấm để vào Cửa ải cuối";
    gateActionLabel = "Vào cửa ải";
  }

  const gateKicker = "Chặng cuối";
  const gateTitle = "Cửa ải cuối";
  const gateLabel = "Ghép ba bảo vật với vai trò của chúng";
  const gatePlate = "Cửa ải cuối";
  const gatePlateSub = null;
  const gateAriaLabel = `Cửa ải cuối. ${gateStatus}. ${gateHint}.`;

  nodes.push({
    id: "gate",
    kind: "gate",
    state: gateState,
    href: gateHref,
    title: gateTitle,
    kicker: gateKicker,
    label: gateLabel,
    plate: gatePlate,
    plateSub: gatePlateSub,
    status: gateStatus,
    hint: gateHint,
    actionLabel: gateActionLabel,
    ariaLabel: gateAriaLabel,
    lockedSay: gateLockedSay,
    score: null,
    levelsPassed: 0,
    levelCount: 0,
    waypoint: GATE_WAYPOINT,
  });

  // 3. Treasure node
  const hasCertificate =
    p.certificateIssuedAt !== null && (revealedMilestone === undefined || revealedMilestone >= 5);

  let trState: MapNodeState;
  let trHref: string | null = null;
  let trStatus: string;
  let trHint: string;
  let trActionLabel: string | null = null;
  let trLockedSay: string | null = null;

  if (hasCertificate) {
    trState = "cleared";
    trHref = "/giay-chung-nhan";
    trStatus = "Đã nhận giấy chứng nhận";
    trHint = "Bấm để xem giấy chứng nhận";
    trActionLabel = "Xem giấy chứng nhận";
  } else if (gateSolved) {
    trState = "current";
    trHref = "/kho-bau";
    trStatus = "Rương đang chờ bạn";
    trHint = "Bấm để mở rương";
    trActionLabel = "Mở kho báu";
  } else {
    trState = "locked";
    trHref = null;
    trStatus = "Chưa mở khóa";
    trHint = "Vượt Cửa ải cuối để mở rương";
    trActionLabel = null;
    trLockedSay = "Rương kho báu nằm sau Cửa ải cuối đó!";
  }

  const trKicker = "Đích đến";
  const trTitle = "Kho báu Sự sống";
  const trLabel = "Mở rương và nhận giấy chứng nhận";
  const trPlate = "Kho báu";
  const trPlateSub = null;
  const trAriaLabel = `Kho báu Sự sống. ${trStatus}. ${trHint}.`;

  nodes.push({
    id: "treasure",
    kind: "treasure",
    state: trState,
    href: trHref,
    title: trTitle,
    kicker: trKicker,
    label: trLabel,
    plate: trPlate,
    plateSub: trPlateSub,
    status: trStatus,
    hint: trHint,
    actionLabel: trActionLabel,
    ariaLabel: trAriaLabel,
    lockedSay: trLockedSay,
    score: null,
    levelsPassed: 0,
    levelCount: 0,
    waypoint: TREASURE_WAYPOINT,
  });

  return nodes;
}

export type MapBeadState = "passed" | "ready" | "locked";

export interface MapBead {
  id: string; // `${chapter slug}-${level}`
  chapter: ChapterSlug;
  level: number;
  waypoint: number;
  state: MapBeadState;
  href: string | null; // null when locked
  title: string; // "2. Nối mạch kiến thức"
  status: string; // "40/40 điểm" | "Sẵn sàng" | "Xem video để mở" | "Chưa mở"
  done: boolean; // true when the level is passed: the UI prefixes `status` with a check icon
  ariaLabel: string;
  lockedSay: string | null;
}

/**
 * One bead per level along the route. Passed levels and the next playable one
 * link straight to their mission route; the rest stay locked. Before the
 * chapter video is watched the first bead leads to the video.
 */
export function buildBeadModel(p: Progress, revealedMilestone?: number): MapBead[] {
  return CHAPTERS.flatMap((ch, i) => {
    const unlocked =
      isChapterUnlocked(p, ch.slug) && (revealedMilestone === undefined || revealedMilestone >= i);
    const chapter = p.chapters[ch.slug];
    const watched = chapter.videoWatchedAt !== null;
    let nextOpen = true;

    return ch.levels.map((lv) => {
      const result = chapter.levels[lv.index];
      let state: MapBeadState = "locked";
      let href: string | null = null;
      let status = "Chưa mở";
      let lockedSay: string | null = null;

      if (!unlocked) {
        const prev = CHAPTERS[i - 1];
        lockedSay = prev ? `Mình phải qua ${prev.mapName} trước đã!` : null;
      } else if (result !== undefined) {
        state = "passed";
        href = `/${ch.slug}/nhiem-vu-${lv.index}`;
        status = `${result.raw}/${lv.max} điểm`;
      } else if (nextOpen) {
        state = "ready";
        nextOpen = false;
        href = watched ? `/${ch.slug}/nhiem-vu-${lv.index}` : `/${ch.slug}`;
        status = watched ? "Sẵn sàng" : "Xem video để mở";
      } else {
        lockedSay = `Qua nhiệm vụ ${lv.index - 1} trước nhé!`;
      }

      return {
        id: `${ch.slug}-${lv.index}`,
        chapter: ch.slug,
        level: lv.index,
        waypoint: CHAPTER_WAYPOINTS[ch.slug] + lv.index,
        state,
        href,
        title: `${lv.index}. ${lv.title}`,
        status,
        done: state === "passed",
        ariaLabel: `${ch.mapName}, nhiệm vụ ${lv.index}: ${lv.title}. ${state === "passed" ? `Đã qua, ${status}` : status}`,
        lockedSay,
      };
    });
  });
}
