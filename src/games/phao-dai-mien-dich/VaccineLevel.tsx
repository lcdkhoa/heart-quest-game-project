"use client";

import { Box, Checkbox, FormControlLabel, Typography } from "@mui/material";
import { useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import Choices from "./Choices";
import {
  LEVEL_NAMES,
  START_FEEDBACK,
  TEXTS,
  VACCINE_CASE,
  VACCINE_EMPTY,
  VACCINE_KICKER,
  VACCINE_REASON_ANSWER,
  VACCINE_REASON_OPTIONS,
  VACCINE_REASON_Q,
  VACCINE_REASON_TITLE,
  VACCINE_REASON_WRONG,
  VACCINE_SIDE,
  VACCINE_VERIFY,
  VACCINE_WIN,
  vaccineSelectionWrong,
} from "./content";
import { useImmuneLevel } from "./useImmuneLevel";

const { instruction, guide, hint } = TEXTS[4];

export default function VaccineLevel({ onComplete }: LevelProps) {
  const level = useImmuneLevel();
  const { play } = useAudio();
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [verified, setVerified] = useState(false);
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

  const toggle = (i: number) =>
    setSelected((s) => {
      const next = new Set(s);
      if (!next.delete(i)) next.add(i);
      return next;
    });

  const verify = () => {
    if (selected.size === 0) return fail(VACCINE_EMPTY);
    const right: readonly number[] = VACCINE_CASE.ans;
    const missed = right.filter((x) => !selected.has(x)).length;
    const wrong = [...selected].filter((x) => !right.includes(x)).length;
    if (missed || wrong) return fail(vaccineSelectionWrong(missed, wrong));
    play("success");
    setVerified(true);
    setFeedback({
      tone: "success",
      text: `✅ Các nhận định được lựa chọn đều phù hợp. ${VACCINE_CASE.explain}`,
    });
  };

  const reason = (i: number) => {
    if (won) return;
    if (i === VACCINE_REASON_ANSWER) {
      play("success");
      setWon(true);
      setFeedback({ tone: "success", text: `✅ HOÀN THÀNH! ${VACCINE_WIN}` });
    } else {
      fail(VACCINE_REASON_WRONG);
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
      title={LEVEL_NAMES[4]}
      step={5}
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
      <Typography color="text.secondary" sx={{ fontSize: "0.85rem", fontWeight: 700 }}>
        {VACCINE_KICKER}
      </Typography>
      <Typography component="h2" sx={{ fontSize: "1.16rem", fontWeight: 900 }}>
        {VACCINE_CASE.title}
      </Typography>
      <Typography sx={{ mb: 1 }}>{VACCINE_CASE.context}</Typography>
      <Typography color="text.secondary" sx={{ mb: 1 }}>
        {VACCINE_SIDE}
      </Typography>
      <Box sx={{ display: "grid", gap: 0.5 }}>
        {VACCINE_CASE.opts.map((text, i) => (
          <FormControlLabel
            key={text}
            sx={{ alignItems: "flex-start", m: 0, minHeight: 44 }}
            control={
              <Checkbox checked={selected.has(i)} disabled={verified} onChange={() => toggle(i)} />
            }
            label={text}
          />
        ))}
      </Box>
      <ModernButton onClick={verify} disabled={verified} sx={{ mt: 1.5 }}>
        {VACCINE_VERIFY}
      </ModernButton>
      {verified && (
        <Choices
          title={VACCINE_REASON_TITLE}
          question={VACCINE_REASON_Q}
          options={VACCINE_REASON_OPTIONS}
          disabled={won}
          onPick={reason}
        />
      )}
    </LevelShell>
  );
}
