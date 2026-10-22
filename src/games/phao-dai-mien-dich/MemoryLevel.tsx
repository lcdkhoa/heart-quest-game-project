"use client";

import { Box, Typography } from "@mui/material";
import { useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import Choices from "./Choices";
import {
  LEVEL_NAMES,
  MEMORY_CHART_LABEL,
  MEMORY_CHART_NOTE,
  MEMORY_Q1_RIGHT,
  MEMORY_QUESTIONS,
  MEMORY_TITLE,
  MEMORY_WIN,
  START_FEEDBACK,
  TEXTS,
} from "./content";
import MemoryChart from "./MemoryChart";
import { useImmuneLevel } from "./useImmuneLevel";

const { instruction, guide, hint } = TEXTS[3];

export default function MemoryLevel({ onComplete }: LevelProps) {
  const level = useImmuneLevel();
  const { play } = useAudio();
  const [step, setStep] = useState(0);
  const [won, setWon] = useState(false);
  const [feedback, setFeedback] = useState<LevelFeedback | null>({
    tone: "info",
    text: START_FEEDBACK,
  });

  const q = MEMORY_QUESTIONS[step];

  const answer = (i: number) => {
    if (won) return;
    if (i !== q.answer) {
      level.addError();
      play("error");
      setFeedback({ tone: "error", text: `❌ ${q.wrong}` });
    } else if (step < MEMORY_QUESTIONS.length - 1) {
      play("tap");
      setStep(step + 1);
      setFeedback({ tone: "success", text: MEMORY_Q1_RIGHT });
    } else {
      play("success");
      setWon(true);
      setFeedback({ tone: "success", text: `✅ HOÀN THÀNH! ${MEMORY_WIN}` });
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
      title={LEVEL_NAMES[3]}
      step={4}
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
      <MemoryChart label={MEMORY_CHART_LABEL} />
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        {MEMORY_CHART_NOTE}
      </Typography>
      <Choices
        key={step}
        title={MEMORY_TITLE}
        question={
          <>
            <Box component="strong">{`Câu ${step + 1}/${MEMORY_QUESTIONS.length}.`}</Box>{" "}
            {q.question}
          </>
        }
        options={q.options}
        disabled={won}
        lettered
        onPick={answer}
      />
    </LevelShell>
  );
}
