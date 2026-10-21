import type { Waypoint } from "./layout";
import { restingWaypoint } from "./mapModel";

export function planReveal(
  seen: number | null,
  now: number,
): { from: number; to: number; animate: boolean } {
  if (seen === null || seen >= now) {
    const dest = restingWaypoint(now);
    return { from: dest, to: dest, animate: false };
  }
  const from = restingWaypoint(seen);
  const to = restingWaypoint(now);
  if (from === to) {
    return { from: to, to: to, animate: false };
  }
  return {
    from,
    to,
    animate: true,
  };
}

export interface HopStep {
  index: number;
  delayMs: number;
  durMs: number;
  facing: 1 | -1;
}

const INITIAL_DELAY_MS = 450;
const BEAD_DUR_MS = 330;
const STEP_DUR_MS = 240;
const MAX_TOTAL_MS = 6000;

export function buildHopTimeline(fromWp: number, toWp: number, wps: Waypoint[]): HopStep[] {
  if (fromWp >= toWp) return [];

  const rawSteps: { index: number; durMs: number; facing: 1 | -1 }[] = [];
  let prevWp = fromWp;

  for (let idx = fromWp + 1; idx <= toWp; idx++) {
    const current = wps[idx];
    const prev = wps[prevWp];
    const durMs = current.kind === "step" ? STEP_DUR_MS : BEAD_DUR_MS;
    const facing: 1 | -1 = current.x >= prev.x ? 1 : -1;
    rawSteps.push({ index: idx, durMs, facing });
    prevWp = idx;
  }

  const rawTotalDur = rawSteps.reduce((sum, s) => sum + s.durMs, 0);
  const rawTotalTime = INITIAL_DELAY_MS + rawTotalDur;

  const scale = rawTotalTime > MAX_TOTAL_MS ? MAX_TOTAL_MS / rawTotalTime : 1;

  let currentDelay = INITIAL_DELAY_MS * scale;
  const timeline: HopStep[] = [];

  for (const step of rawSteps) {
    const scaledDur = step.durMs * scale;
    timeline.push({
      index: step.index,
      delayMs: Math.round(currentDelay),
      durMs: Math.round(scaledDur),
      facing: step.facing,
    });
    currentDelay += scaledDur;
  }

  return timeline;
}
