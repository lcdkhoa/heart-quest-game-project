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
  MEMORY_ANSWER,
  MEMORY_CHART_LABEL,
  MEMORY_CHART_NOTE,
  MEMORY_EMPTY,
  MEMORY_EVENTS,
  MEMORY_OPTIONS,
  MEMORY_ORDER,
  MEMORY_Q,
  MEMORY_Q_TITLE,
  MEMORY_RESET,
  MEMORY_STEP_TITLE,
  MEMORY_UNDO,
  MEMORY_WIN,
  MEMORY_WRONG,
  MEMORY_WRONG_ORDER,
  START_FEEDBACK,
  TEXTS,
} from "./content";
import MemoryChart from "./MemoryChart";
import { useImmuneLevel } from "./useImmuneLevel";

const { instruction, guide, hint } = TEXTS[3];

const eventText = (id: number) => MEMORY_EVENTS.find((e) => e.id === id)?.text ?? "";

export default function MemoryLevel({ onComplete }: LevelProps) {
  const level = useImmuneLevel();
  const { play } = useAudio();
  const [order, setOrder] = useState<readonly number[]>([]);
  const [ordered, setOrdered] = useState(false);
  const [won, setWon] = useState(false);
  const [feedback, setFeedback] = useState<LevelFeedback | null>({
    tone: "info",
    text: START_FEEDBACK,
  });

  const fail = (text: string) => {
    level.addError();
    play("error");
    setFeedback({ tone: "error", text: `❌ ${text}` });
  };

  const pick = (id: number) => {
    const next = [...order, id];
    play("tap");
    if (next.length < MEMORY_ORDER.length) {
      setOrder(next);
    } else if (next.join(",") === MEMORY_ORDER.join(",")) {
      setOrder(next);
      setOrdered(true);
    } else {
      setOrder([]);
      fail(MEMORY_WRONG_ORDER);
    }
  };

  const answer = (i: number) => {
    if (won) return;
    if (i === MEMORY_ANSWER) {
      play("success");
      setWon(true);
      setFeedback({ tone: "success", text: `✅ HOÀN THÀNH! ${MEMORY_WIN}` });
    } else {
      fail(MEMORY_WRONG);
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

  const remaining = MEMORY_EVENTS.filter((e) => !order.includes(e.id));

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
      <Typography component="h2" sx={{ fontSize: "1.16rem", fontWeight: 900, mt: 2, mb: 1 }}>
        {MEMORY_STEP_TITLE}
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, minHeight: 44, mb: 1 }}>
        {order.length === 0 ? (
          <Typography color="text.secondary">{MEMORY_EMPTY}</Typography>
        ) : (
          order.map((id, i) => (
            <Box
              key={id}
              component="span"
              sx={{
                px: 1.5,
                py: 0.75,
                borderRadius: 5,
                fontWeight: 700,
                bgcolor: "var(--lh-selection-bg)",
                border: "1px solid var(--lh-action-primary)",
              }}
            >
              {`${i + 1}. ${eventText(id)}`}
            </Box>
          ))
        )}
      </Box>
      {!ordered && (
        <Box sx={{ display: "grid", gap: 1 }}>
          {remaining.map((e) => (
            <ModernButton
              key={e.id}
              buttonVariant="secondary"
              onClick={() => pick(e.id)}
              sx={{ justifyContent: "flex-start", textAlign: "left", whiteSpace: "normal" }}
            >
              {e.text}
            </ModernButton>
          ))}
        </Box>
      )}
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1.5 }}>
        <ModernButton
          buttonVariant="secondary"
          disabled={ordered}
          onClick={() => setOrder((o) => o.slice(0, -1))}
        >
          {MEMORY_UNDO}
        </ModernButton>
        <ModernButton buttonVariant="secondary" disabled={ordered} onClick={() => setOrder([])}>
          {MEMORY_RESET}
        </ModernButton>
      </Box>
      {ordered && (
        <Choices
          title={MEMORY_Q_TITLE}
          question={MEMORY_Q}
          options={MEMORY_OPTIONS}
          disabled={won}
          onPick={answer}
        />
      )}
    </LevelShell>
  );
}
