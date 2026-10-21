"use client";

import { Box, Tooltip } from "@mui/material";
import { keyframes } from "@mui/system";
import { useEffect, useState, useSyncExternalStore } from "react";
import ClockIcon from "@/components/icons/ClockIcon";
import { formatClock, totalElapsedMs } from "@/domain/stageClock";
import { useProgress } from "@/storage/ProgressProvider";
import { useStageClock } from "./StageClockProvider";

const blink = keyframes`
  50% { opacity: 0.15; }
`;

const TOOLTIP_TEXT =
  "Đồng hồ chỉ chạy khi bạn làm nhiệm vụ lần đầu và ở Cửa ải cuối. Bằng điểm thì bạn nào ít thời gian hơn sẽ xếp trên.";

const emptySubscribe = () => () => {};

function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function useTicker(isRunning: boolean, sliceFrom: number): number {
  const [now, setNow] = useState(sliceFrom);
  const [prevSliceFrom, setPrevSliceFrom] = useState(sliceFrom);

  if (sliceFrom !== prevSliceFrom) {
    setPrevSliceFrom(sliceFrom);
    setNow(sliceFrom);
  }

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  return now;
}

export default function RaceClock() {
  const state = useProgress();
  const stageClock = useStageClock();
  const mounted = useMounted();

  const live = stageClock?.live ?? null;
  const isRunning = live !== null;
  const sliceFrom = live?.sliceFrom ?? 0;
  const now = useTicker(isRunning, sliceFrom);

  if (state.status !== "ready") return null;
  const progress = state.progress;
  if (!progress.player) return null;

  const totalMs = totalElapsedMs(progress, live, now);
  const timeDisplay = mounted ? formatClock(totalMs) : "--:--";

  return (
    <Tooltip title={TOOLTIP_TEXT} enterTouchDelay={0} arrow>
      <Box
        component="span"
        role="timer"
        aria-label="Đồng hồ thi đua"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 1,
          px: 1.5,
          py: 0.5,
          pl: 1,
          borderRadius: "999px",
          border: "1.5px solid",
          borderColor: isRunning ? "var(--lh-relic-gold)" : "var(--lh-border-subtle)",
          backgroundColor: isRunning ? "var(--lh-relic-gold-soft)" : "var(--lh-surface-raised)",
          color: isRunning ? "var(--lh-relic-gold-text)" : "var(--lh-text-secondary)",
          fontFamily: "var(--font-display)",
          fontWeight: 800,
          fontSize: "1rem",
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
          userSelect: "none",
        }}
      >
        <ClockIcon size={18} />
        <Box component="span" data-testid="race-clock-value">
          {timeDisplay}
        </Box>
        <Box
          component="span"
          aria-hidden="true"
          sx={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            backgroundColor: isRunning ? "var(--lh-blood-red)" : "var(--lh-text-secondary)",
            opacity: isRunning ? 1 : 0.5,
            animation: isRunning ? `${blink} 1s steps(2) infinite` : "none",
            "@media (prefers-reduced-motion: reduce)": {
              animation: "none",
            },
          }}
        />
        <Box
          component="span"
          sx={{
            position: "absolute",
            width: 1,
            height: 1,
            padding: 0,
            margin: -1,
            overflow: "hidden",
            clip: "rect(0, 0, 0, 0)",
            whiteSpace: "nowrap",
            border: 0,
          }}
        >
          {isRunning ? "Đang chạy" : "Tạm dừng"}
        </Box>
      </Box>
    </Tooltip>
  );
}
