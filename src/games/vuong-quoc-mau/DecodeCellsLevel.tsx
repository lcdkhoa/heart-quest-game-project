"use client";

import { Box, Typography } from "@mui/material";
import { useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import {
  DECODE_GUIDE,
  DECODE_HINT,
  DECODE_PICK_FIRST,
  DECODE_WRONG,
  LEVEL_NAMES,
  clues,
  parts,
} from "./content";

const POINTS = 10;
const MAX = clues.length * POINTS;

export default function DecodeCellsLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);

  const finished = index >= clues.length;
  const clue = clues[Math.min(index, clues.length - 1)];

  const check = () => {
    if (finished) return;
    if (selected === null) {
      setFeedback({ tone: "info", text: DECODE_PICK_FIRST });
      return;
    }
    if (selected === clue.a) {
      session.award(POINTS);
      play("success");
      setFeedback({ tone: "success", text: `✅ ${clue.why}` });
      setIndex(index + 1);
      setSelected(null);
    } else {
      session.addError();
      session.penalize(3);
      play("error");
      setFeedback({ tone: "error", text: `🔍 ${DECODE_WRONG} Hãy thử lại.` });
    }
  };

  const hint = () => {
    session.addHint();
    session.penalize(2);
    setFeedback({ tone: "info", text: `💡 ${DECODE_HINT} (−2 điểm)` });
  };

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
        ) : (
          <>
            <ModernButton onClick={check}>Kiểm tra</ModernButton>
            <ModernButton buttonVariant="secondary" onClick={hint}>
              💡 Gợi ý (−2 điểm)
            </ModernButton>
          </>
        )
      }
    >
      <Typography color="text.secondary" sx={{ mb: 1.5 }}>
        {DECODE_GUIDE}
      </Typography>
      {finished ? (
        <Typography sx={{ fontSize: "1.16rem", fontWeight: 900 }}>
          Em đã giải mã đủ 4 mẫu máu!
        </Typography>
      ) : (
        <>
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
            {`KÍNH HIỂN VI • MẪU ${index + 1}/${clues.length}`}
          </Typography>
          <Typography sx={{ fontSize: "1.16rem", fontWeight: 900, my: 1.5 }}>{clue.q}</Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
              gap: 1.25,
            }}
          >
            {parts.map(([name, emoji], i) => (
              <Box
                key={name}
                component="button"
                type="button"
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
                sx={{
                  minHeight: 44,
                  font: "inherit",
                  color: "text.primary",
                  cursor: "pointer",
                  textAlign: "center",
                  p: 1.5,
                  borderRadius: 2,
                  border: "2px solid",
                  borderColor:
                    selected === i ? "var(--lh-action-primary)" : "var(--lh-border-subtle)",
                  bgcolor: selected === i ? "var(--lh-selection-bg)" : "background.paper",
                  "&:focus-visible": {
                    outline: "3px solid var(--lh-action-primary)",
                    outlineOffset: 2,
                  },
                }}
              >
                <Box component="span" aria-hidden sx={{ display: "block", fontSize: 42 }}>
                  {emoji}
                </Box>
                <b>{name}</b>
              </Box>
            ))}
          </Box>
        </>
      )}
    </LevelShell>
  );
}
