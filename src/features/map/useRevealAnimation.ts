"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import { buildWaypoints } from "./layout";
import { loadMapSeen, saveMapSeen } from "./mapSeen";
import { restingWaypoint } from "./mapModel";
import { buildHopTimeline, planReveal } from "./reveal";

const WAYPOINTS = buildWaypoints("landscape");

const ARRIVAL_LINES: Record<number, string> = {
  1: "Đã mở khóa Pháo đài Miễn dịch!",
  2: "Đã mở khóa Mê cung Trái tim!",
  3: "Đủ ba bảo vật rồi! Vào Cửa ải cuối thôi!",
  4: "Rương kho báu đã mở!",
};

export interface UseRevealAnimationOptions {
  milestone: 0 | 1 | 2 | 3 | 4 | 5;
  ready: boolean;
  hasPlayer: boolean;
  onArrival?: (milestone: number) => void;
  playSfx?: (sfx: "success" | "error") => void;
}

export function useRevealAnimation({
  milestone: currentMilestone,
  ready,
  hasPlayer,
  onArrival,
  playSfx,
}: UseRevealAnimationOptions) {
  const reducedMotion = useReducedMotion();

  // Lazy read seen once per mount
  const [initialSeen] = useState<number | null>(() => {
    return typeof window === "undefined" ? null : loadMapSeen();
  });

  const targetWp = restingWaypoint(currentMilestone);
  const plan = planReveal(initialSeen, currentMilestone);

  const [pos, setPos] = useState<number>(() => {
    // If not ready yet or no animation planned, place directly at target or from
    if (reducedMotion || !plan.animate) {
      return targetWp;
    }
    return plan.from;
  });

  const [facing, setFacing] = useState<1 | -1>(1);
  const [running, setRunning] = useState<boolean>(() => {
    if (typeof window === "undefined" || reducedMotion) return false;
    return plan.animate;
  });
  const [popKey, setPopKey] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState<string | null>(null);
  const [say, setSay] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState<string | null>(null);
  const [durMs, setDurMs] = useState<number>(330);
  const [prevMilestone, setPrevMilestone] = useState(currentMilestone);

  if (prevMilestone !== currentMilestone) {
    setPrevMilestone(currentMilestone);
    if (!plan.animate || reducedMotion) {
      setPos(targetWp);
      setRunning(false);
    } else {
      setPos(plan.from);
      setRunning(true);
    }
  }

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const hasAnimatedRef = useRef<boolean>(false);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  const announceLive = useCallback((msg: string) => {
    const t = setTimeout(() => {
      setLiveMessage(msg);
    }, 0);
    timersRef.current.push(t);
  }, []);

  const fastForward = useCallback(() => {
    clearAllTimers();
    setPos(targetWp);
    setRunning(false);
    setFacing(1);
    setPopKey(null);
  }, [clearAllTimers, targetWp]);

  const nudgeLocked = useCallback(
    (nodeId: string, lockedSay: string) => {
      playSfx?.("error");
      setShakeKey(nodeId);
      setSay(lockedSay);
      setLiveMessage(lockedSay);

      const t1 = setTimeout(() => setShakeKey(null), 450);
      const t2 = setTimeout(() => setSay(null), 3500);
      timersRef.current.push(t1, t2);
    },
    [playSfx],
  );

  useEffect(() => {
    if (!ready || !hasPlayer) return;

    // First visit: initialSeen was null -> save now and do not animate
    if (initialSeen === null) {
      saveMapSeen(undefined, currentMilestone);
      return;
    }

    // Reset or changed player (seen > now): snap directly and save
    if (initialSeen > currentMilestone) {
      saveMapSeen(undefined, currentMilestone);
      return;
    }

    // Already seen: stay still
    if (initialSeen === currentMilestone || !plan.animate) {
      return;
    }

    // Reduced motion: snap directly and announce arrival speech
    if (reducedMotion) {
      saveMapSeen(undefined, currentMilestone);
      const line = ARRIVAL_LINES[currentMilestone];
      if (line) {
        announceLive(line);
      }
      return;
    }

    // Only run if tab is visible
    if (typeof document !== "undefined" && document.visibilityState !== "visible") {
      saveMapSeen(undefined, currentMilestone);
      return;
    }

    // Animate reveal!
    // Save seen immediately so reload won't re-animate
    saveMapSeen(undefined, currentMilestone);

    const fromWp = plan.from;
    const toWp = plan.to;
    const timeline = buildHopTimeline(fromWp, toWp, WAYPOINTS);

    if (timeline.length === 0) {
      return;
    }

    hasAnimatedRef.current = true;

    timeline.forEach((step) => {
      const t = setTimeout(() => {
        setPos(step.index);
        setFacing(step.facing);
        setDurMs(step.durMs);
      }, step.delayMs);
      timersRef.current.push(t);
    });

    const lastStep = timeline[timeline.length - 1];
    const finishDelay = lastStep.delayMs + lastStep.durMs;

    const endTimer = setTimeout(() => {
      setRunning(false);
      setFacing(1);
      setPos(toWp);

      const targetId =
        currentMilestone === 1
          ? "phao-dai-mien-dich"
          : currentMilestone === 2
            ? "me-cung-trai-tim"
            : currentMilestone === 3
              ? "gate"
              : currentMilestone === 4
                ? "treasure"
                : null;

      if (targetId) {
        setPopKey(targetId);
        const tPop = setTimeout(() => setPopKey(null), 700);
        timersRef.current.push(tPop);
      }

      const arrivalSpeech = ARRIVAL_LINES[currentMilestone];
      if (arrivalSpeech) {
        setSay(arrivalSpeech);
        announceLive(arrivalSpeech);
        const tSay = setTimeout(() => setSay(null), 4000);
        timersRef.current.push(tSay);
      }

      playSfx?.("success");
      onArrival?.(currentMilestone);
    }, finishDelay);

    timersRef.current.push(endTimer);

    return () => {
      clearAllTimers();
    };
  }, [
    ready,
    hasPlayer,
    initialSeen,
    currentMilestone,
    targetWp,
    plan.animate,
    plan.from,
    plan.to,
    reducedMotion,
    announceLive,
    clearAllTimers,
    onArrival,
    playSfx,
  ]);

  const atNode = !running && [0, 4, 10, 14, 17].includes(pos);

  return {
    pos,
    facing,
    running,
    atNode,
    popKey,
    shakeKey,
    say,
    liveMessage,
    durMs,
    nudgeLocked,
    fastForward,
  };
}
