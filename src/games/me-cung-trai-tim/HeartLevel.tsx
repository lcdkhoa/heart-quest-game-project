"use client";

import { LockIcon } from "@/components/icons";
import { Box, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import { ANATOMY, HEART_WRONG_HINT, LEVEL_NAMES, type ChamberId } from "./content";
import HeartImage, { HEART_ASPECT, HEART_BG, type ChamberState } from "./HeartImage";

const POINTS = 5;
const MAX = ANATOMY.length * POINTS;
const WRONG_FLASH_MS = 520;

// Fit the heart to the viewport height so the whole picture (and every chamber) shows without
// scrolling on a short laptop screen. Everything above the heart frame at md+ (HUD, stage padding,
// panel padding, level heading) is about 281px at 1366x600 (measured: frame top = 280.5px).
const HEART_FRAME_TOP = 281;
// The frame adds a 2px border and 12px padding on each side around the picture.
const HEART_FRAME_CHROME = 2 * (2 + 12);
const HEART_BOTTOM_SLACK = 8;
// Picture height = 100dvh - frame top - frame chrome (top + bottom) - slack = 100dvh - 317px.
const HEART_TOP_OFFSET = HEART_FRAME_TOP + HEART_FRAME_CHROME + HEART_BOTTOM_SLACK;
const HEART_MIN_WIDTH = 200;
// Frame width = picture height x aspect + chrome; never above 480 (so tall screens and portrait
// phones are unchanged) and never below a usable minimum.
const HEART_FRAME_MAX_WIDTH = `max(${HEART_MIN_WIDTH}px, min(480px, calc((100dvh - ${HEART_TOP_OFFSET}px) * ${HEART_ASPECT} + ${HEART_FRAME_CHROME}px)))`;

export default function HeartLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  const [step, setStep] = useState(0);
  const [wrongId, setWrongId] = useState<ChamberId | null>(null);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const finished = step >= ANATOMY.length;
  const current = ANATOMY[Math.min(step, ANATOMY.length - 1)];

  const choose = (id: ChamberId) => {
    if (finished) return;
    if (id === current.id) {
      session.award(POINTS);
      const next = step + 1;
      setStep(next);
      play("success");
      setFeedback({
        tone: "success",
        text:
          next === ANATOMY.length
            ? "Đã khám phá đủ bốn ngăn tim!"
            : `${current.name}! Tiếp tục nào.`,
      });
    } else {
      session.addError();
      play("error");
      setWrongId(id);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setWrongId(null), WRONG_FLASH_MS);
      setFeedback({ tone: "error", text: `${HEART_WRONG_HINT}` });
    }
  };

  const states: Partial<Record<ChamberId, ChamberState>> = {};
  ANATOMY.slice(0, step).forEach((a) => (states[a.id] = "glow"));
  if (wrongId) states[wrongId] = "wrong";

  const finish = () => {
    const outcome = session.complete();
    if (outcome) onComplete(outcome);
  };

  return (
    <LevelShell
      title={LEVEL_NAMES[0]}
      step={1}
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
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.22fr 0.78fr" },
          gap: 2.25,
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            border: "2px solid var(--lh-border-subtle)",
            borderRadius: 3,
            p: 1.5,
            bgcolor: HEART_BG,
            maxWidth: HEART_FRAME_MAX_WIDTH,
            width: "100%",
            mx: "auto",
          }}
        >
          <HeartImage states={states} onSelect={choose} />
        </Box>
        <Box>
          <Typography
            sx={{
              display: "inline-block",
              fontWeight: 700,
              px: 1.5,
              py: 0.5,
              borderRadius: 2,
              bgcolor: "var(--lh-selection-bg)",
            }}
          >
            <LockIcon size={16} sx={{ mr: 0.75, verticalAlign: "-3px" }} />
            {`Đã mở ${step} / ${ANATOMY.length}`}
          </Typography>
          <Typography sx={{ fontSize: "1.16rem", fontWeight: 900, my: 1.5 }}>
            {finished ? "Bốn ngăn tim đã được mở khóa!" : current.q}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 1.5 }}>
            Chạm trực tiếp vào một buồng tim trên hình.
          </Typography>
          <Typography sx={{ mb: 1 }}>
            Vòng 1 chỉ gồm 4 lượt chạm ngắn gọn. Mỗi lựa chọn đúng: <b>5 điểm</b>.
          </Typography>
          <Typography>
            Mẹo nhớ nhanh: <b>nhĩ ở trên, thất ở dưới</b>. Bên phải tim nằm ở phía trái của hình
            minh họa.
          </Typography>
        </Box>
      </Box>
    </LevelShell>
  );
}
