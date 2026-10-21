"use client";

import { useEffect, useRef } from "react";
import type { StageKey } from "@/domain/stageClock";
import { useProgressDispatch } from "@/storage/ProgressProvider";
import { useStageClock } from "./StageClockProvider";

export function useStageTimer(stage: StageKey, running: boolean) {
  const dispatch = useProgressDispatch();
  const clockContext = useStageClock();
  const sliceFromRef = useRef<number>(0);
  const runningRef = useRef(running);
  const stageRef = useRef(stage);
  const clockContextRef = useRef(clockContext);

  useEffect(() => {
    runningRef.current = running;
    stageRef.current = stage;
    clockContextRef.current = clockContext;
  });

  const stageKind = stage.kind;
  const stageChapter = stage.kind === "level" ? stage.chapter : "";
  const stageLevel = stage.kind === "level" ? stage.level : 0;

  useEffect(() => {
    if (!running) {
      if (clockContextRef.current?.live) {
        clockContextRef.current.setLive(null);
      }
      return;
    }

    const now = Date.now();
    sliceFromRef.current = now;
    clockContextRef.current?.setLive({ stage: stageRef.current, sliceFrom: now });

    const flush = () => {
      if (!runningRef.current) return;
      const currentFrom = sliceFromRef.current;
      const nextFrom = Date.now();
      sliceFromRef.current = nextFrom;
      clockContextRef.current?.updateSliceFrom(nextFrom);
      void dispatch({
        type: "accrueStageTime",
        stage: stageRef.current,
        fromMs: currentFrom,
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
