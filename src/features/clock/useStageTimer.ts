"use client";

import { useEffect, useRef } from "react";
import { normalizeName } from "@/domain/player";
import type { StageKey } from "@/domain/stageClock";
import { useProgress, useProgressDispatch } from "@/storage/ProgressProvider";
import { useStageClock } from "./StageClockProvider";

export function useStageTimer(stage: StageKey, running: boolean) {
  const dispatch = useProgressDispatch();
  const progressState = useProgress();
  const clockContext = useStageClock();
  const sliceFromRef = useRef<number>(0);
  const runningRef = useRef(running);
  const stageRef = useRef(stage);
  const clockContextRef = useRef(clockContext);
  const progressStateRef = useRef(progressState);
  const ownerPlayerRef = useRef<string>("");
  const hasCapturedRef = useRef<boolean>(false);

  useEffect(() => {
    runningRef.current = running;
    stageRef.current = stage;
    clockContextRef.current = clockContext;
    progressStateRef.current = progressState;

    if (running && !hasCapturedRef.current && progressState.status === "ready") {
      ownerPlayerRef.current = normalizeName(progressState.progress?.player?.name ?? "");
      hasCapturedRef.current = true;
    }
  });

  const stageKind = stage.kind;
  const stageChapter = stage.kind === "level" ? stage.chapter : "";
  const stageLevel = stage.kind === "level" ? stage.level : 0;

  useEffect(() => {
    if (!running) {
      hasCapturedRef.current = false;
      ownerPlayerRef.current = "";
      if (clockContextRef.current?.live) {
        clockContextRef.current.setLive(null);
      }
      return;
    }

    const now = Date.now();
    sliceFromRef.current = now;
    clockContextRef.current?.setLive({ stage: stageRef.current, sliceFrom: now });

    const ps = progressStateRef.current;
    if (ps.status === "ready") {
      ownerPlayerRef.current = normalizeName(ps.progress?.player?.name ?? "");
      hasCapturedRef.current = true;
    } else {
      hasCapturedRef.current = false;
      ownerPlayerRef.current = "";
    }

    const flush = () => {
      if (!runningRef.current) return;
      if (!hasCapturedRef.current && progressStateRef.current.status === "ready") {
        ownerPlayerRef.current = normalizeName(
          progressStateRef.current.progress?.player?.name ?? "",
        );
        hasCapturedRef.current = true;
      }
      const currentFrom = sliceFromRef.current;
      const nextFrom = Date.now();
      sliceFromRef.current = nextFrom;
      clockContextRef.current?.updateSliceFrom(nextFrom);
      void dispatch({
        type: "accrueStageTime",
        stage: stageRef.current,
        fromMs: currentFrom,
        player: ownerPlayerRef.current,
      });
    };

    // Periodic checkpoint every 5s:
    const intervalId = setInterval(flush, 5000);

    const handleVisibility = () => {
      flush();
    };

    const handlePageHide = () => {
      flush();
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibility);
    }
    if (typeof window !== "undefined") {
      window.addEventListener("pagehide", handlePageHide);
    }

    return () => {
      clearInterval(intervalId);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibility);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("pagehide", handlePageHide);
      }
      flush();
      clockContextRef.current?.setLive(null);
    };
  }, [running, stageKind, stageChapter, stageLevel, dispatch]);

  return {
    getSliceFrom: () => sliceFromRef.current,
  };
}
