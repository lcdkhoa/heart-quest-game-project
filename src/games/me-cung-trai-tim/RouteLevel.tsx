"use client";

import { CompassIcon } from "@/components/icons";
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import ModernSnackbar from "@/components/ModernSnackbar";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import CirculationMap from "./CirculationMap";
import { LEVEL_NAMES, PULMONARY_DONE, SEGMENTS, STATIONS, WRONG_TEXT } from "./content";

const POINTS = 5;
const MAX = SEGMENTS * POINTS;
const WRONG_FLASH_MS = 520;
const TOAST_MS = 4000;

const chip = (on: boolean, color: string) => ({
  display: "inline-block",
  fontWeight: 700,
  fontSize: "0.85rem",
  px: 1.5,
  py: 0.5,
  borderRadius: 999,
  border: "1.5px dashed var(--lh-border-subtle)",
  color: "text.secondary",
  transition: "all 0.3s",
  ...(on && {
    borderStyle: "solid",
    borderColor: color,
    color,
    bgcolor: `color-mix(in srgb, ${color} 12%, transparent)`,
  }),
});

export default function RouteLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  const compact = useMediaQuery(useTheme().breakpoints.down("sm"));
  const [done, setDone] = useState(0);
  const [wrong, setWrong] = useState<{ i: number; key: number } | null>(null);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);
  // The map is taller than most screens, so the inline feedback under it is often out of view.
  // A wrong tap shows a toast pinned to the viewport instead; `toast` counts wrong taps to replay it.
  const [toast, setToast] = useState<number | null>(null);
  const finished = done >= SEGMENTS;
  const at = done % SEGMENTS;
  // The red flash on a wrongly tapped station fades after the shake.
  useEffect(() => {
    if (!wrong) return;
    const t = setTimeout(() => setWrong(null), WRONG_FLASH_MS);
    return () => clearTimeout(t);
  }, [wrong]);

  const pick = (i: number) => {
    if (finished || i === at) return;
    const next = (at + 1) % SEGMENTS;
    if (i !== next) {
      session.addError();
      play("error");
      setWrong((w) => ({ i, key: (w?.key ?? 0) + 1 }));
      setFeedback(null);
      setToast((t) => (t ?? 0) + 1);
      return;
    }
    session.award(POINTS);
    play("success");
    setWrong(null);
    setToast(null);
    const n = done + 1;
    setDone(n);
    setFeedback({
      tone: "success",
      text:
        n === SEGMENTS
          ? "Hồng Hồng đã hoàn thành cả hai vòng tuần hoàn!"
          : n === PULMONARY_DONE
            ? "Máu đã đi hết vòng tuần hoàn nhỏ: nhận O₂ ở phổi rồi về tâm nhĩ trái."
            : `Đúng đường! Tới ${STATIONS[next].name}.`,
    });
  };

  const finish = () => {
    const outcome = session.complete();
    if (outcome) onComplete(outcome);
  };

  return (
    <LevelShell
      title={LEVEL_NAMES[1]}
      step={2}
      total={3}
      errors={session.errors}
      hints={session.hints}
      feedback={feedback}
      actions={
        finished ? (
          <ModernButton onClick={finish} disabled={session.done} withArrow>
            Tiếp tục
          </ModernButton>
        ) : null
      }
    >
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 1.5 }}>
        <Typography component="span" sx={chip(true, "var(--lh-quest-done)")}>
          <CompassIcon size={16} sx={{ mr: 0.75, verticalAlign: "-3px" }} />
          {`Đã nối ${done}/${SEGMENTS} đoạn`}
        </Typography>
        <Typography component="span" sx={chip(done >= PULMONARY_DONE, "var(--lh-feedback-info)")}>
          Vòng tuần hoàn nhỏ
        </Typography>
        <Typography component="span" sx={chip(finished, "var(--lh-blood-red)")}>
          Vòng tuần hoàn lớn
        </Typography>
      </Box>
      <Typography sx={{ fontWeight: 700, fontSize: "1.1rem", mb: 1.5 }}>
        {finished ? (
          "Bạn đã tự nối đúng cả hai vòng tuần hoàn!"
        ) : (
          <>
            Hồng Hồng đang ở{" "}
            <Box component="b" sx={{ color: "var(--lh-relic-gold-text)" }}>
              {STATIONS[at].name}
            </Box>
            . Máu đi đến đâu tiếp theo?
          </>
        )}
      </Typography>
      <Box
        sx={{
          border: "1.5px solid var(--lh-border-subtle)",
          borderRadius: 3,
          bgcolor: "var(--lh-surface-page)",
          p: { xs: 0.5, sm: 1 },
        }}
      >
        <CirculationMap
          done={done}
          wrong={wrong?.i ?? null}
          wrongKey={wrong?.key ?? 0}
          compact={compact}
          onPick={pick}
        />
      </Box>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          mt: 1.25,
          color: "text.secondary",
          fontSize: "0.875rem",
          fontWeight: 600,
        }}
      >
        <span>
          <Box
            component="i"
            sx={{
              display: "inline-block",
              width: 22,
              height: 5,
              borderRadius: 1,
              mr: 0.75,
              verticalAlign: "middle",
              bgcolor: "var(--lh-feedback-info)",
            }}
          />
          Máu nhiều CO₂ (đỏ thẫm)
        </span>
        <span>
          <Box
            component="i"
            sx={{
              display: "inline-block",
              width: 22,
              height: 5,
              borderRadius: 1,
              mr: 0.75,
              verticalAlign: "middle",
              bgcolor: "var(--lh-blood-red)",
            }}
          />
          Máu giàu O₂ (đỏ tươi)
        </span>
      </Box>
      <ModernSnackbar
        key={toast ?? 0}
        open={toast !== null}
        message={WRONG_TEXT}
        severity="error"
        autoHideDuration={TOAST_MS}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        showClose
        onClose={() => setToast(null)}
      />
    </LevelShell>
  );
}
