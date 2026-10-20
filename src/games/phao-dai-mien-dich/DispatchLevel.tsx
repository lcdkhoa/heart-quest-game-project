"use client";

import { Box, Typography } from "@mui/material";
import { useRef, useState, type KeyboardEvent } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import Choices from "./Choices";
import {
  DISPATCH_ANSWER,
  DISPATCH_EAT,
  DISPATCH_JUMP,
  DISPATCH_LEGEND,
  DISPATCH_OPTIONS,
  DISPATCH_Q,
  DISPATCH_Q_TITLE,
  DISPATCH_WIN,
  DISPATCH_WRONG,
  GRID_SIZE,
  GRID_START,
  GRID_TARGETS,
  LEVEL_NAMES,
  START_FEEDBACK,
  TEXTS,
} from "./content";
import { useImmuneLevel } from "./useImmuneLevel";

const { instruction, guide, hint } = TEXTS[1];

const dist = (a: number, b: number) =>
  Math.abs(Math.floor(a / GRID_SIZE) - Math.floor(b / GRID_SIZE)) +
  Math.abs((a % GRID_SIZE) - (b % GRID_SIZE));

/** Neighbour of `pos` in the arrow direction, or null at the edge. */
function neighbour(pos: number, key: string): number | null {
  const row = Math.floor(pos / GRID_SIZE);
  const col = pos % GRID_SIZE;
  if (key === "ArrowUp") return row > 0 ? pos - GRID_SIZE : null;
  if (key === "ArrowDown") return row < GRID_SIZE - 1 ? pos + GRID_SIZE : null;
  if (key === "ArrowLeft") return col > 0 ? pos - 1 : null;
  if (key === "ArrowRight") return col < GRID_SIZE - 1 ? pos + 1 : null;
  return null;
}

export default function DispatchLevel({ onComplete }: LevelProps) {
  const level = useImmuneLevel();
  const { play } = useAudio();
  const [pos, setPos] = useState(GRID_START);
  const [targets, setTargets] = useState<ReadonlySet<number>>(new Set(GRID_TARGETS));
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [feedback, setFeedback] = useState<LevelFeedback | null>({
    tone: "info",
    text: START_FEEDBACK,
  });

  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const asking = targets.size === 0;

  const fail = (text: string) => {
    level.addError();
    play("error");
    setFeedback({ tone: "error", text: `❌ ${text}` });
  };

  const goTo = (to: number) => {
    if (asking) return;
    if (dist(pos, to) !== 1) {
      fail(DISPATCH_JUMP);
      return;
    }
    if (targets.has(to)) {
      const next = new Set(targets);
      next.delete(to);
      setTargets(next);
      play("success");
      setFeedback({ tone: "success", text: DISPATCH_EAT });
    } else {
      setPos(to);
      setMoves((m) => m + 1);
      play("tap");
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const to = neighbour(pos, e.key);
    if (to === null || asking) return;
    // The white cell moves to `to`, unless `to` holds a bacterium (eaten in place).
    const landing = targets.has(to) ? pos : to;
    goTo(to);
    cells.current[landing]?.focus();
  };

  const answer = (i: number) => {
    if (won) return;
    if (i === DISPATCH_ANSWER) {
      play("success");
      setWon(true);
      setFeedback({ tone: "success", text: `✅ HOÀN THÀNH! ${DISPATCH_WIN}` });
    } else {
      fail(DISPATCH_WRONG);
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
      title={LEVEL_NAMES[1]}
      step={2}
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
        role="group"
        aria-label="Lưới 5 × 5"
        onKeyDown={onKeyDown}
        sx={{
          display: "grid",
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gap: 0.75,
          width: "100%",
          maxWidth: 420,
          mx: "auto",
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
          const here = i === pos;
          return (
            <Box
              key={i}
              component="button"
              type="button"
              ref={(el: HTMLButtonElement | null) => {
                cells.current[i] = el;
              }}
              aria-label={`Ô ${i + 1}`}
              aria-current={here ? "true" : undefined}
              onClick={() => goTo(i)}
              sx={{
                aspectRatio: "1 / 1",
                minWidth: 44,
                minHeight: 44,
                p: 0,
                fontSize: "1.5rem",
                cursor: "pointer",
                borderRadius: 2,
                color: "var(--lh-text-primary)",
                bgcolor: here ? "var(--lh-selection-bg)" : "var(--lh-surface-card)",
                border: "2px solid",
                borderColor: here ? "var(--lh-action-primary)" : "var(--lh-border-subtle)",
                "&:hover": { bgcolor: "var(--lh-overlay-soft)" },
                "&:focus-visible": {
                  outline: "3px solid var(--lh-action-primary)",
                  outlineOffset: 1,
                },
              }}
            >
              {here ? "🛡️" : targets.has(i) ? "🦠" : ""}
            </Box>
          );
        })}
      </Box>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        {DISPATCH_LEGEND} Dùng phím mũi tên để di chuyển.
      </Typography>
      <Typography component="h2" sx={{ fontSize: "1.16rem", fontWeight: 900, mt: 1.5 }}>
        {`Vi khuẩn còn: ${targets.size} • Bước đi: ${moves}`}
      </Typography>
      {asking && (
        <Choices
          title={DISPATCH_Q_TITLE}
          question={DISPATCH_Q}
          options={DISPATCH_OPTIONS}
          disabled={won}
          onPick={answer}
        />
      )}
    </LevelShell>
  );
}
