"use client";

import { Box, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import { ANATOMY, HEART_WRONG_HINT, LEVEL_NAMES, type ChamberId } from "./content";
import HeartSvg, { CHAMBER_HITS, HEART_VIEWBOX, type ChamberState } from "./HeartSvg";

const POINTS = 5;
const MAX = ANATOMY.length * POINTS;
const WRONG_FLASH_MS = 520;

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
            ? "✨ Đã khám phá đủ bốn ngăn tim!"
            : `✅ ${current.name}! Tiếp tục nào.`,
      });
    } else {
      session.addError();
      play("error");
      setWrongId(id);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setWrongId(null), WRONG_FLASH_MS);
      setFeedback({ tone: "error", text: `💡 ${HEART_WRONG_HINT}` });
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
          <ModernButton onClick={finish} disabled={session.done}>
            Tiếp tục ➜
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
            maxWidth: 560,
            width: "100%",
            mx: "auto",
          }}
        >
          <Box sx={{ position: "relative" }}>
            <HeartSvg states={states} />
            {ANATOMY.map((a) => {
              const h = CHAMBER_HITS[a.id];
              return (
                <Box
                  key={a.id}
                  component="button"
                  type="button"
                  aria-label={a.name}
                  onClick={() => choose(a.id)}
                  sx={{
                    position: "absolute",
                    left: `${(h.x / HEART_VIEWBOX.w) * 100}%`,
                    top: `${(h.y / HEART_VIEWBOX.h) * 100}%`,
                    width: `${(h.w / HEART_VIEWBOX.w) * 100}%`,
                    height: `${(h.h / HEART_VIEWBOX.h) * 100}%`,
                    minWidth: 44,
                    minHeight: 44,
                    p: 0,
                    m: 0,
                    border: 0,
                    background: "transparent",
                    cursor: "pointer",
                    borderRadius: 2,
                    "&:hover": { background: "var(--lh-overlay-soft)" },
                    "&:focus-visible": {
                      outline: "3px solid var(--lh-action-primary)",
                      outlineOffset: -3,
                    },
                  }}
                />
              );
            })}
          </Box>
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
            {`🔑 Đã mở ${step} / ${ANATOMY.length}`}
          </Typography>
          <Typography sx={{ fontSize: "1.16rem", fontWeight: 900, my: 1.5 }}>
            {finished ? "Bốn ngăn tim đã được mở khóa!" : current.q}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 1.5 }}>
            👆 Chạm vào một trong bốn ngăn tim có màu khác nhau
          </Typography>
          <Typography sx={{ mb: 1 }}>
            💖 Vòng 1 chỉ gồm 4 lượt chạm ngắn gọn. Mỗi lựa chọn đúng: <b>5 điểm</b>.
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
