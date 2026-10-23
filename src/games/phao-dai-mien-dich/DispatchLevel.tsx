"use client";

import { LightbulbIcon, useReducedMotion } from "@/components/icons";
import { Box, Typography } from "@mui/material";
import { keyframes } from "@mui/system";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import BloodPartIcon from "@/games/vuong-quoc-mau/BloodPartIcon";
import {
  DISPATCH_EAT,
  DISPATCH_JUMP,
  DISPATCH_LEGEND,
  DISPATCH_WIN,
  GRID_SIZE,
  GRID_START,
  GRID_TARGETS,
  LEVEL_NAMES,
  START_FEEDBACK,
  TEXTS,
} from "./content";
import SampleGlyph from "./SampleGlyph";
import { useImmuneLevel } from "./useImmuneLevel";

const { instruction, guide, hint } = TEXTS[1];

// Phagocytosis, played in the eaten cell once the white cell has moved in. --ox/--oy point back to
// the cell it came from; STEP is one cell plus the grid gap (gap 0.75 = 6px).
const EAT_MS = 900;
const STEP = "(100% + 6px)";
const FROM = `calc(var(--ox) * ${STEP}), calc(var(--oy) * ${STEP})`;
// The pseudopod reaches out from the previous cell, then pulls back.
const reach = keyframes`
  0% { transform: rotate(var(--rot)) scaleX(0); }
  30% { transform: rotate(var(--rot)) scaleX(1); }
  65%, 100% { transform: rotate(var(--rot)) scaleX(0); }
`;
// The bacterium is dragged back into the white cell and engulfed.
const engulf = keyframes`
  0%, 30% { transform: translate(0, 0) scale(1); opacity: 1; }
  65% { transform: translate(${FROM}) scale(0); opacity: 0; }
  100% { transform: translate(${FROM}) scale(0); opacity: 0; }
`;
// Then the white cell steps into the emptied cell.
const step = keyframes`
  0%, 65% { transform: translate(${FROM}); }
  100% { transform: translate(0, 0); }
`;

interface Eat {
  cell: number;
  ox: number;
  oy: number;
}

const layer = {
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  pointerEvents: "none",
} as const;

/** Decorative bacterium sprite filling a grid cell (static target or the one being engulfed). */
function Bacterium({ sx }: { sx?: object }) {
  return (
    <Box component="span" data-bacterium="true" sx={{ ...layer, ...sx }}>
      <Box component="span" sx={{ display: "flex", width: "62%", height: "62%" }}>
        <SampleGlyph kind="bacteria-cocci" />
      </Box>
    </Box>
  );
}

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
  const [eat, setEat] = useState<Eat | null>(null);
  const [won, setWon] = useState(false);
  const reduced = useReducedMotion();
  const [feedback, setFeedback] = useState<LevelFeedback | null>({
    tone: "info",
    text: START_FEEDBACK,
  });

  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const goTo = (to: number) => {
    if (won) return;
    if (dist(pos, to) !== 1) {
      level.addError();
      play("error");
      setFeedback({ tone: "error", text: `${DISPATCH_JUMP}` });
      return;
    }
    // The white cell always moves; entering a bacterium's cell eats it on the way in.
    setPos(to);
    setMoves((m) => m + 1);
    if (targets.has(to)) {
      const next = new Set(targets);
      next.delete(to);
      setTargets(next);
      setEat({
        cell: to,
        ox: (pos % GRID_SIZE) - (to % GRID_SIZE),
        oy: Math.floor(pos / GRID_SIZE) - Math.floor(to / GRID_SIZE),
      });
      play("success");
      if (next.size === 0) {
        setWon(true);
        setFeedback({ tone: "success", text: `HOÀN THÀNH! ${DISPATCH_WIN}` });
      } else {
        setFeedback({ tone: "success", text: DISPATCH_EAT });
      }
    } else {
      setEat(null);
      play("tap");
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const to = neighbour(pos, e.key);
    if (to === null || won) return;
    goTo(to);
    cells.current[to]?.focus();
  };

  const takeHint = () => {
    level.takeHint();
    setFeedback({ tone: "info", text: `${hint}` });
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
          <ModernButton onClick={finish} disabled={level.done} withArrow>
            Tiếp tục
          </ModernButton>
        ) : (
          <ModernButton
            buttonVariant="secondary"
            onClick={takeHint}
            startIcon={<LightbulbIcon size={18} />}
          >
            Gợi ý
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
          const eating = here && !reduced && eat?.cell === i ? eat : null;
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
                position: "relative",
                zIndex: eating ? 1 : undefined,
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
              {eating && (
                <Box
                  key={`${eating.ox},${eating.oy},${moves}`}
                  aria-hidden="true"
                  style={
                    {
                      "--ox": eating.ox,
                      "--oy": eating.oy,
                      "--rot": `${Math.atan2(-eating.oy, -eating.ox)}rad`,
                    } as CSSProperties
                  }
                  sx={{ position: "absolute", inset: 0, pointerEvents: "none" }}
                >
                  <Box
                    sx={{
                      position: "absolute",
                      left: `calc(50% + var(--ox) * ${STEP})`,
                      top: `calc(38% + var(--oy) * ${STEP})`,
                      width: `calc${STEP}`,
                      height: "24%",
                      transformOrigin: "0 50%",
                      transform: "rotate(var(--rot)) scaleX(0)",
                      borderRadius: 999,
                      bgcolor: "var(--lh-surface-card)",
                      border: "2px solid var(--lh-wbc-stroke)",
                      animation: `${reach} ${EAT_MS}ms ease-in-out both`,
                    }}
                  />
                  <Bacterium sx={{ animation: `${engulf} ${EAT_MS}ms ease-in both` }} />
                </Box>
              )}
              {here && (
                <Box
                  component="span"
                  data-cell="wbc"
                  sx={{
                    ...layer,
                    ...(eating && { animation: `${step} ${EAT_MS}ms ease-out both` }),
                  }}
                  style={
                    eating ? ({ "--ox": eating.ox, "--oy": eating.oy } as CSSProperties) : undefined
                  }
                >
                  <BloodPartIcon part="wbc" style={{ width: "70%", height: "70%" }} />
                </Box>
              )}
              {!here && targets.has(i) && <Bacterium />}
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
    </LevelShell>
  );
}
