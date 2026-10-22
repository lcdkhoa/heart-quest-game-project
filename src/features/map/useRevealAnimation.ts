"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import { CHAPTERS } from "@/content/chapters";
import { buildWaypoints } from "./layout";
import { loadMapSeen, saveMapSeen } from "./mapSeen";
import { restingWaypoint } from "./mapModel";
import { buildHopTimeline, planReveal } from "./reveal";

const WAYPOINTS = buildWaypoints("landscape");
const NODE_WAYPOINTS = WAYPOINTS.map((w, idx) => (w.kind === "node" ? idx : -1)).filter(
  (idx) => idx !== -1,
);

const ARRIVAL_LINES: Record<number, string> = {
  1: `Đã mở khóa ${CHAPTERS[1]?.mapName ?? "Pháo đài Miễn dịch"}!`,
  2: `Đã mở khóa ${CHAPTERS[2]?.mapName ?? "Mê cung Trái tim"}!`,
  3: "Đủ ba bảo vật rồi! Vào Cửa ải cuối thôi!",
  4: "Rương kho báu đã mở!",
  5: "Kho báu đã mở!",
};

export interface UseRevealAnimationOptions {
  milestone: 0 | 1 | 2 | 3 | 4 | 5;
  /** Where Hồng Hồng rests (see `restingWaypointFor`); defaults to the milestone's node. */
  restWaypoint?: number;
  ready: boolean;
  hasPlayer: boolean;
  onArrival?: (milestone: number) => void;
  playSfx?: (sfx: "success" | "error") => void;
}

export function useRevealAnimation({
  milestone: currentMilestone,
  restWaypoint,
  ready,
  hasPlayer,
  onArrival,
  playSfx,
}: UseRevealAnimationOptions) {
  const reducedMotion = useReducedMotion();

  // Seen state for render-time calculations
  const [seen, setSeen] = useState<number | null>(() => {
    return typeof window === "undefined" ? null : loadMapSeen();
  });

  // Seen ref for fresh reads in effects and storage listener
  const seenRef = useRef<number | null>(seen);

  // Tab visibility state
  const [isDocVisible, setIsDocVisible] = useState<boolean>(() => {
    if (typeof document === "undefined") return true;
    return document.visibilityState === "visible";
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (seenRef.current === null) {
      const s = loadMapSeen();
      seenRef.current = s;
    }

    const onVisibilityChange = () => {
      setIsDocVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === "heart_quest_map_seen") {
        const val = e.newValue !== null ? Number(e.newValue) : null;
        seenRef.current = val;
        setSeen(val);
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const targetWp = restWaypoint ?? restingWaypoint(currentMilestone);
  const plan = planReveal(seen, currentMilestone, targetWp);

  const [pos, setPos] = useState<number>(() => {
    if (reducedMotion || !plan.animate || !isDocVisible) return targetWp;
    return plan.from;
  });

  const [facing, setFacing] = useState<1 | -1>(1);
  const [running, setRunning] = useState<boolean>(() => {
    if (typeof window === "undefined" || reducedMotion || !isDocVisible) return false;
    return plan.animate;
  });
  const [popKey, setPopKey] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState<string | null>(null);
  const [say, setSay] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState<string | null>(null);
  const [liveKey, setLiveKey] = useState<number>(0);
  const [durMs, setDurMs] = useState<number>(330);
  const [revealedMilestone, setRevealedMilestone] = useState<number>(() => {
    if (reducedMotion || !plan.animate || seen === null || !isDocVisible) return currentMilestone;
    return seen;
  });

  const [prevMilestone, setPrevMilestone] = useState(currentMilestone);
  const [prevVisible, setPrevVisible] = useState(isDocVisible);
  const [prevTarget, setPrevTarget] = useState(targetWp);

  if (
    prevMilestone !== currentMilestone ||
    prevVisible !== isDocVisible ||
    prevTarget !== targetWp
  ) {
    setPrevMilestone(currentMilestone);
    setPrevVisible(isDocVisible);
    setPrevTarget(targetWp);
    const p = planReveal(seen, currentMilestone, targetWp);
    if (!p.animate || reducedMotion || !isDocVisible) {
      setPos(targetWp);
      setRunning(false);
      setRevealedMilestone(currentMilestone);
    } else {
      setPos(p.from);
      setRunning(true);
      setRevealedMilestone(seen ?? currentMilestone);
    }
  }

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  const announceLive = useCallback((msg: string) => {
    const t = setTimeout(() => {
      setLiveMessage(msg);
      setLiveKey((k) => k + 1);
    }, 0);
    timersRef.current.push(t);
  }, []);

  const fastForward = useCallback(() => {
    clearAllTimers();
    setPos(targetWp);
    setRunning(false);
    setFacing(1);
    setPopKey(null);
    setRevealedMilestone(currentMilestone);
  }, [clearAllTimers, currentMilestone, targetWp]);

  const nudgeLocked = useCallback(
    (nodeId: string, lockedSay: string) => {
      playSfx?.("error");
      setShakeKey(nodeId);
      setSay(lockedSay);
      setLiveMessage(lockedSay);
      setLiveKey((k) => k + 1);

      const t1 = setTimeout(() => setShakeKey(null), 450);
      const t2 = setTimeout(() => setSay(null), 3500);
      timersRef.current.push(t1, t2);
    },
    [playSfx],
  );

  const playSfxRef = useRef(playSfx);
  const onArrivalRef = useRef(onArrival);
  useEffect(() => {
    playSfxRef.current = playSfx;
    onArrivalRef.current = onArrival;
  });

  const syncSeen = useCallback((m: number) => {
    const t = setTimeout(() => setSeen(m), 0);
    timersRef.current.push(t);
  }, []);

  useEffect(() => {
    if (!ready || !hasPlayer) return;

    // Tab is hidden: do NOT save seen, do NOT move pos, do NOT set running.
    if (!isDocVisible) {
      return;
    }

    const currentSeen = seenRef.current;

    // First visit: initialSeen was null -> save now, do not animate
    if (currentSeen === null) {
      saveMapSeen(undefined, currentMilestone);
      seenRef.current = currentMilestone;
      syncSeen(currentMilestone);
      return;
    }

    // Reset or changed player (seen > now): snap directly and save
    if (currentSeen > currentMilestone) {
      saveMapSeen(undefined, currentMilestone);
      seenRef.current = currentMilestone;
      syncSeen(currentMilestone);
      return;
    }

    const p = planReveal(currentSeen, currentMilestone, targetWp);

    // Already seen or no animation planned (e.g. 4 -> 5)
    if (!p.animate) {
      saveMapSeen(undefined, currentMilestone);
      seenRef.current = currentMilestone;
      syncSeen(currentMilestone);
      return;
    }

    // Reduced motion: snap directly and announce arrival speech
    if (reducedMotion) {
      saveMapSeen(undefined, currentMilestone);
      seenRef.current = currentMilestone;
      syncSeen(currentMilestone);
      const line = ARRIVAL_LINES[currentMilestone];
      if (line) {
        const t = setTimeout(() => {
          setLiveMessage(line);
          setLiveKey((k) => k + 1);
        }, 0);
        timersRef.current.push(t);
      }
      return;
    }

    // Target node ID for pop and scrollIntoView
    const targetId =
      currentMilestone === 1
        ? "phao-dai-mien-dich"
        : currentMilestone === 2
          ? "me-cung-trai-tim"
          : currentMilestone === 3
            ? "gate"
            : currentMilestone >= 4
              ? "treasure"
              : null;

    // Scroll into view on mobile before hopping
    if (targetId && typeof document !== "undefined") {
      const el = document.querySelector(`[data-node-id="${targetId}"]`);
      if (typeof el?.scrollIntoView === "function") {
        el.scrollIntoView({ block: "center", behavior: reducedMotion ? "auto" : "smooth" });
      }
    }

    const fromWp = p.from;
    const toWp = p.to;
    const timeline = buildHopTimeline(fromWp, toWp, WAYPOINTS);

    if (timeline.length === 0) {
      saveMapSeen(undefined, currentMilestone);
      seenRef.current = currentMilestone;
      syncSeen(currentMilestone);
      return;
    }

    // Animate reveal!
    const tStart = setTimeout(() => {
      setRunning(true);
      setPos(fromWp);
      setRevealedMilestone(currentSeen);
    }, 0);
    timersRef.current.push(tStart);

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
      saveMapSeen(undefined, currentMilestone);
      seenRef.current = currentMilestone;
      setSeen(currentMilestone);
      setRunning(false);
      setFacing(1);
      setPos(toWp);
      setRevealedMilestone(currentMilestone);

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

      playSfxRef.current?.("success");
      onArrivalRef.current?.(currentMilestone);
    }, finishDelay);

    timersRef.current.push(endTimer);

    return () => {
      clearAllTimers();
    };
  }, [
    ready,
    hasPlayer,
    isDocVisible,
    currentMilestone,
    targetWp,
    reducedMotion,
    announceLive,
    clearAllTimers,
    syncSeen,
  ]);

  const atNode = !running && NODE_WAYPOINTS.includes(pos);

  return {
    pos,
    facing,
    running,
    atNode,
    popKey,
    shakeKey,
    say,
    liveMessage,
    liveKey,
    durMs,
    revealedMilestone,
    nudgeLocked,
    fastForward,
  };
}
