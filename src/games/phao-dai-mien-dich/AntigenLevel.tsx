"use client";

import { Box, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import { useCountdown } from "@/games/engine/useCountdown";
import Choices from "./Choices";
import {
  ANTIGEN_ANSWER,
  ANTIGEN_MATCHED,
  ANTIGEN_NOTE,
  ANTIGEN_OPTIONS,
  ANTIGEN_Q,
  ANTIGEN_Q_TITLE,
  ANTIGEN_ROUND1_DONE,
  ANTIGEN_ROUNDS,
  ANTIGEN_TIMEOUT,
  ANTIGEN_WIN,
  ANTIGEN_WRONG,
  antigenMismatch,
  LEVEL_NAMES,
  ROUND_PAUSE_MS,
  SPEED_SECONDS,
  START_FEEDBACK,
  SYMBOL_NAME,
  TEXTS,
  type Symbol3,
} from "./content";
import { useImmuneLevel } from "./useImmuneLevel";

const { instruction, guide, hint } = TEXTS[2];
const SPEED_ROUND = 1;
const FLASH_MS = 550;

function SymbolGlyph({ value }: { value: Symbol3 }) {
  return (
    <Box
      component="span"
      role="img"
      aria-label={SYMBOL_NAME[value]}
      sx={{ fontSize: "2rem", lineHeight: 1, color: "var(--lh-action-primary)" }}
    >
      {value}
    </Box>
  );
}

export default function AntigenLevel({ onComplete }: LevelProps) {
  const level = useImmuneLevel();
  const { play } = useAudio();
  const [round, setRound] = useState(0);
  const [matched, setMatched] = useState(false); // current round solved
  const [timedOut, setTimedOut] = useState(false);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [won, setWon] = useState(false);
  const [feedback, setFeedback] = useState<LevelFeedback | null>({
    tone: "info",
    text: START_FEEDBACK,
  });

  const speed = round === SPEED_ROUND;
  const r = ANTIGEN_ROUNDS[round];

  const fail = (text: string) => {
    level.addError();
    play("error");
    setFeedback({ tone: "error", text: `❌ ${text}` });
  };

  const { remaining, reset } = useCountdown(SPEED_SECONDS, {
    running: speed && !matched && !timedOut,
    onExpire: () => {
      setTimedOut(true);
      fail(ANTIGEN_TIMEOUT);
    },
  });

  // Timers owned by this level; cleared if it unmounts mid-pause.
  const pause = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flash = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (pause.current) clearTimeout(pause.current);
      if (flash.current) clearTimeout(flash.current);
    },
    [],
  );

  const choose = (i: number) => {
    if (matched || timedOut) return;
    const picked = r.ab[i];
    if (picked !== r.ag) {
      setWrongIdx(i);
      if (flash.current) clearTimeout(flash.current);
      flash.current = setTimeout(() => setWrongIdx(null), FLASH_MS);
      fail(antigenMismatch(picked, r.ag));
      return;
    }
    setWrongIdx(null);
    setMatched(true);
    play("success");
    if (!speed) {
      setFeedback({ tone: "success", text: ANTIGEN_ROUND1_DONE });
      pause.current = setTimeout(() => {
        pause.current = null;
        setRound(SPEED_ROUND);
        setMatched(false);
      }, ROUND_PAUSE_MS);
    }
  };

  const answer = (i: number) => {
    if (won) return;
    if (i === ANTIGEN_ANSWER) {
      play("success");
      setWon(true);
      setFeedback({ tone: "success", text: `✅ HOÀN THÀNH! ${ANTIGEN_WIN}` });
    } else {
      fail(ANTIGEN_WRONG);
    }
  };

  const retry = () => {
    reset();
    setTimedOut(false);
    setFeedback({ tone: "info", text: START_FEEDBACK });
  };

  const takeHint = () => {
    level.takeHint();
    setFeedback({ tone: "info", text: `💡 ${hint}` });
  };

  const finish = () => {
    const outcome = level.finish();
    if (outcome) onComplete(outcome);
  };

  const asking = speed && matched;

  return (
    <LevelShell
      title={LEVEL_NAMES[2]}
      step={3}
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
      {timedOut ? (
        <Box sx={{ textAlign: "center", py: 3 }}>
          <Typography component="h2" sx={{ fontSize: "1.4rem", fontWeight: 900, mb: 1.5 }}>
            ⏱️ Hết giờ!
          </Typography>
          <ModernButton onClick={retry}>Thử lại vòng tốc độ</ModernButton>
        </Box>
      ) : (
        <>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
              mb: 1,
            }}
          >
            <Typography sx={{ fontWeight: 900 }}>
              {`🧬 Kháng nguyên ${String.fromCharCode(65 + round)} · ${SYMBOL_NAME[r.ag]}`}
            </Typography>
            <Typography color="text.secondary" sx={{ fontWeight: 700 }}>
              {speed ? "⏳ Vòng tốc độ" : "🔎 Nhận diện"}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              p: 1.5,
              mb: 1.5,
              borderRadius: 2,
              border: "2px solid var(--lh-border-subtle)",
              bgcolor: "var(--lh-surface-card)",
            }}
          >
            <SymbolGlyph value={r.ag} />
            <Typography sx={{ fontWeight: 900 }}>
              {`CHỌN KHÁNG THỂ CÓ KÝ HIỆU ${SYMBOL_NAME[r.ag]}`}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(96px, 1fr))",
              gap: 1,
            }}
          >
            {r.ab.map((sym, i) => {
              const right = matched && sym === r.ag;
              const wrong = wrongIdx === i;
              return (
                <Box
                  key={i}
                  component="button"
                  type="button"
                  disabled={matched}
                  aria-label={`Kháng thể ${i + 1}, vị trí gắn hình ${SYMBOL_NAME[sym]}`}
                  onClick={() => choose(i)}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 0.5,
                    minHeight: 96,
                    p: 1,
                    cursor: "pointer",
                    borderRadius: 2,
                    color: "var(--lh-text-primary)",
                    bgcolor: right
                      ? "var(--lh-selection-bg)"
                      : wrong
                        ? "var(--lh-overlay-soft)"
                        : "var(--lh-surface-card)",
                    border: "2px solid",
                    borderColor: right
                      ? "var(--lh-feedback-success)"
                      : wrong
                        ? "var(--lh-feedback-error)"
                        : "var(--lh-border-subtle)",
                    "&:hover:not(:disabled)": { bgcolor: "var(--lh-overlay-soft)" },
                    "&:focus-visible": {
                      outline: "3px solid var(--lh-action-primary)",
                      outlineOffset: 1,
                    },
                  }}
                >
                  <Box
                    component="span"
                    aria-hidden="true"
                    sx={{ fontWeight: 900, fontSize: "1.4rem" }}
                  >
                    Y
                  </Box>
                  <span aria-hidden="true">
                    <SymbolGlyph value={sym} />
                  </span>
                  <Box component="small" aria-hidden="true">
                    {`Kháng thể ${i + 1}`}
                  </Box>
                </Box>
              );
            })}
          </Box>
          {speed && (
            <Box sx={{ mt: 1.5 }}>
              <Box
                aria-hidden="true"
                sx={{
                  height: 10,
                  borderRadius: 5,
                  overflow: "hidden",
                  bgcolor: "var(--lh-track)",
                }}
              >
                <Box
                  sx={{
                    height: "100%",
                    width: `${(remaining / SPEED_SECONDS) * 100}%`,
                    bgcolor: "var(--lh-relic-gold)",
                  }}
                />
              </Box>
              <Typography sx={{ mt: 0.5 }}>{`Còn ${Math.ceil(remaining)} giây`}</Typography>
            </Box>
          )}
          <Typography component="h2" sx={{ fontSize: "1.16rem", fontWeight: 900, mt: 1.5 }}>
            {`Mẫu ${round + 1}/2`}
          </Typography>
          <Typography color="text.secondary">{matched ? ANTIGEN_MATCHED : ANTIGEN_NOTE}</Typography>
          {asking && (
            <Choices
              title={ANTIGEN_Q_TITLE}
              question={ANTIGEN_Q}
              options={ANTIGEN_OPTIONS}
              disabled={won}
              onPick={answer}
            />
          )}
        </>
      )}
    </LevelShell>
  );
}
