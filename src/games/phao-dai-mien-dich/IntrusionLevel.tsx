"use client";

import { Box, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import { shuffle } from "@/games/engine/rng";
import type { LevelProps } from "@/games/engine/types";
import Choices from "./Choices";
import {
  INTRUSION_FOUND_ALL,
  INTRUSION_FOUND_SOME,
  INTRUSION_LEGEND,
  INTRUSION_SIDE,
  INTRUSION_WHY,
  INTRUSION_WHY_ANSWER,
  INTRUSION_WHY_TITLE,
  INTRUSION_WHY_WRONG,
  INTRUSION_WIN,
  INTRUSION_WRONG_SAMPLE,
  LEVEL_NAMES,
  SAMPLES,
  SLOTS,
  START_FEEDBACK,
  TEXTS,
} from "./content";
import SampleGlyph from "./SampleGlyph";
import { useImmuneLevel } from "./useImmuneLevel";

const FLASH_MS = 550;
const TARGET_COUNT = 3;
const { instruction, guide, hint } = TEXTS[0];

export default function IntrusionLevel({ onComplete, rng }: LevelProps) {
  const level = useImmuneLevel();
  const { play } = useAudio();
  const [samples] = useState(() => shuffle(SAMPLES, rng ?? Math.random));
  const [found, setFound] = useState<ReadonlySet<number>>(new Set());
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [won, setWon] = useState(false);
  const [feedback, setFeedback] = useState<LevelFeedback | null>({
    tone: "info",
    text: START_FEEDBACK,
  });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const asking = found.size === TARGET_COUNT;

  const fail = (text: string) => {
    level.addError();
    play("error");
    setFeedback({ tone: "error", text: `❌ ${text}` });
  };

  const pick = (i: number) => {
    if (asking) return;
    if (samples[i].bacterium) {
      if (found.has(i)) return;
      const next = new Set(found).add(i);
      setFound(next);
      play("tap");
      setFeedback({
        tone: "success",
        text: next.size < TARGET_COUNT ? INTRUSION_FOUND_SOME : INTRUSION_FOUND_ALL,
      });
    } else {
      setWrongIdx(i);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setWrongIdx(null), FLASH_MS);
      fail(INTRUSION_WRONG_SAMPLE);
    }
  };

  const answer = (i: number) => {
    if (won) return;
    if (i === INTRUSION_WHY_ANSWER) {
      play("success");
      setWon(true);
      setFeedback({ tone: "success", text: `✅ HOÀN THÀNH! ${INTRUSION_WIN}` });
    } else {
      fail(INTRUSION_WHY_WRONG);
    }
  };

  const takeHint = () => {
    level.takeHint();
    setFeedback({ tone: "info", text: `💡 ${hint}` });
  };

  const finish = () => {
    const outcome = level.finish();
    if (outcome) onComplete(outcome);
  };

  return (
    <LevelShell
      title={LEVEL_NAMES[0]}
      step={1}
      total={5}
      errors={level.errors}
      hints={level.hints}
      feedback={feedback}
      actions={
        won ? (
          <ModernButton onClick={finish} disabled={level.done}>
            Tiếp tục ➜
          </ModernButton>
        ) : (
          <ModernButton buttonVariant="secondary" onClick={takeHint}>
            💡 Gợi ý
          </ModernButton>
        )
      }
    >
      <Typography sx={{ fontWeight: 700 }}>{instruction}</Typography>
      <Typography color="text.secondary" sx={{ mb: 1.5 }}>
        {guide}
      </Typography>
      <Box
        sx={{
          position: "relative",
          width: "100%",
          maxWidth: 560,
          mx: "auto",
          aspectRatio: "4 / 3",
          border: "2px solid var(--lh-border-subtle)",
          borderRadius: 3,
          bgcolor: "var(--lh-surface-raised)",
          overflow: "hidden",
        }}
      >
        {/* the wound */}
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            left: "6%",
            top: "8%",
            width: "88%",
            height: "6%",
            borderRadius: 4,
            bgcolor: "var(--lh-blood-red)",
            opacity: 0.35,
          }}
        />
        {samples.map((sample, i) => {
          const [left, top] = SLOTS[i];
          const marked = found.has(i);
          return (
            <Box
              key={i}
              component="button"
              type="button"
              aria-label={`Mẫu vật ${i + 1}`}
              onClick={() => pick(i)}
              sx={{
                position: "absolute",
                left: `${left}%`,
                top: `${top}%`,
                transform: "translate(-50%, -50%)",
                width: 44,
                height: 44,
                p: 0.5,
                m: 0,
                borderRadius: "50%",
                cursor: "pointer",
                color: "var(--lh-text-primary)",
                bgcolor: "transparent",
                border: "2px solid",
                borderColor: marked
                  ? "var(--lh-feedback-success)"
                  : wrongIdx === i
                    ? "var(--lh-feedback-error)"
                    : "transparent",
                "&:hover": { bgcolor: "var(--lh-overlay-soft)" },
                "&:focus-visible": {
                  outline: "3px solid var(--lh-action-primary)",
                  outlineOffset: 1,
                },
              }}
            >
              <SampleGlyph kind={sample.kind} />
            </Box>
          );
        })}
      </Box>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        {INTRUSION_LEGEND}
      </Typography>
      <Typography component="h2" sx={{ fontSize: "1.16rem", fontWeight: 900, mt: 1.5 }}>
        {`Đã phát hiện: ${found.size}/${TARGET_COUNT}`}
      </Typography>
      <Typography color="text.secondary">{INTRUSION_SIDE}</Typography>
      {asking && (
        <Choices
          title={INTRUSION_WHY_TITLE}
          options={INTRUSION_WHY}
          disabled={won}
          onPick={answer}
        />
      )}
    </LevelShell>
  );
}
