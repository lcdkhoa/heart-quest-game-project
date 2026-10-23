"use client";

import { LightbulbIcon } from "@/components/icons";
import { Box, Typography } from "@mui/material";
import { useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import BloodPartIcon from "./BloodPartIcon";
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
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);

  const last = index >= clues.length - 1;
  const clue = clues[index];

  const check = () => {
    if (locked) return;
    if (selected === null) {
      setFeedback({ tone: "info", text: DECODE_PICK_FIRST });
      return;
    }
    if (selected === clue.a) {
      session.award(POINTS);
      play("success");
      setFeedback({ tone: "success", text: `${clue.why}` });
      setLocked(true);
    } else {
      session.addError();
      session.penalize(3);
      play("error");
      setFeedback({ tone: "error", text: `${DECODE_WRONG} Hãy thử lại.` });
    }
  };

  const next = () => {
    setIndex(index + 1);
    setSelected(null);
    setLocked(false);
    setFeedback(null);
  };

  const hint = () => {
    session.addHint();
    session.penalize(2);
    setFeedback({ tone: "info", text: `${DECODE_HINT} (−2 điểm)` });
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
        locked ? (
          last ? (
            <ModernButton onClick={finish} disabled={session.done} withArrow>
              Tiếp tục
            </ModernButton>
          ) : (
            <ModernButton onClick={next} withArrow>
              Tiếp tục
            </ModernButton>
          )
        ) : (
          <>
            <ModernButton onClick={check}>Kiểm tra</ModernButton>
            <ModernButton
              buttonVariant="secondary"
              onClick={hint}
              startIcon={<LightbulbIcon size={18} />}
            >
              Gợi ý (−2 điểm)
            </ModernButton>
          </>
        )
      }
    >
      <Typography color="text.secondary" sx={{ mb: 1.5 }}>
        {DECODE_GUIDE}
      </Typography>
      {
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
            {parts.map((p, i) => (
              <Box
                key={p.name}
                component="button"
                type="button"
                aria-pressed={selected === i}
                disabled={locked}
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
                <Box
                  component="span"
                  aria-hidden
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontSize: 42,
                    mb: 0.5,
                  }}
                >
                  <BloodPartIcon part={p.icon} />
                </Box>
                <b>{p.name}</b>
              </Box>
            ))}
          </Box>
        </>
      }
    </LevelShell>
  );
}
