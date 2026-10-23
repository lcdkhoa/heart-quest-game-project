"use client";

import { CheckIcon, LightbulbIcon } from "@/components/icons";
import { Typography } from "@mui/material";
import { useCallback, useMemo, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import TapOrDrag from "@/games/engine/TapOrDrag";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import BloodPartIcon from "./BloodPartIcon";
import {
  LEVEL_NAMES,
  MATCH_GUIDE,
  MATCH_HINT,
  MATCH_INTRO,
  MATCH_RIGHT,
  answers,
  fns,
  matchWrong,
  parts,
} from "./content";

const MAX = 15;

export default function MatchFunctionsLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  // matches[functionIndex] = part index
  const [matches, setMatches] = useState<Record<number, number>>({});
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);

  const count = Object.keys(matches).length;
  const usedParts = useMemo(() => new Set(Object.values(matches)), [matches]);

  const onPlace = useCallback(
    (itemId: string, targetId: string) => {
      if (solved) return;
      const p = Number(itemId);
      const t = Number(targetId);
      setMatches((m) => {
        const next: Record<number, number> = {};
        for (const [k, v] of Object.entries(m)) if (v !== p) next[Number(k)] = v;
        next[t] = p;
        return next;
      });
      setWrong([]);
      setFeedback(null);
    },
    [solved],
  );

  const items = useMemo(
    () =>
      parts.map((p, i) => ({
        id: String(i),
        label: p.name,
        icon: <BloodPartIcon part={p.icon} style={{ fontSize: 36 }} />,
        note: usedParts.has(i) ? "Đã ghép" : undefined,
        noteIcon: usedParts.has(i) ? <CheckIcon size={14} /> : undefined,
      })),
    [usedParts],
  );

  const targets = useMemo(
    () =>
      fns.map((f, i) => {
        const v = matches[i];
        return {
          id: String(i),
          label: `Vị trí ${i + 1} ${f}`,
          filled: v === undefined ? "Chưa ghép" : parts[v].name,
          filledIcon:
            v === undefined ? undefined : (
              <BloodPartIcon part={parts[v].icon} style={{ fontSize: 24 }} />
            ),
          state:
            solved || (v !== undefined && !wrong.includes(i) && wrong.length > 0)
              ? ("ok" as const)
              : wrong.includes(i)
                ? ("bad" as const)
                : undefined,
        };
      }),
    [matches, wrong, solved],
  );

  const check = () => {
    if (solved || count !== 4) return;
    const failed = answers.flatMap((v, i) => (matches[i] === v ? [] : [i]));
    if (failed.length === 0) {
      session.award(MAX);
      play("success");
      setSolved(true);
      setWrong([]);
      setFeedback({ tone: "success", text: `${MATCH_RIGHT}` });
    } else {
      session.addError();
      session.penalize(3);
      play("error");
      setWrong(failed);
      setFeedback({
        tone: "error",
        text: `${matchWrong(failed.map((i) => i + 1))} Hãy thử lại.`,
      });
    }
  };

  const hint = () => {
    session.addHint();
    session.penalize(2);
    setFeedback({ tone: "info", text: `${MATCH_HINT} (−2 điểm)` });
  };

  const finish = () => {
    const outcome = session.complete();
    if (outcome) onComplete(outcome);
  };

  return (
    <LevelShell
      title={LEVEL_NAMES[1]}
      step={2}
      total={3}
      errors={session.errors}
      hints={session.hints}
      feedback={feedback}
      actions={
        solved ? (
          <ModernButton onClick={finish} disabled={session.done} withArrow>
            Tiếp tục
          </ModernButton>
        ) : (
          <>
            <ModernButton onClick={check} disabled={count !== 4}>
              Kiểm tra
            </ModernButton>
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
      <Typography color="text.secondary" sx={{ mb: 1 }}>
        {MATCH_GUIDE}
      </Typography>
      <Typography
        sx={{ fontWeight: 700, mb: 1.5 }}
      >{`PHÒNG THÍ NGHIỆM • GHÉP ĐỦ 4 CẶP`}</Typography>
      <Typography sx={{ mb: 1.5 }}>{MATCH_INTRO}</Typography>
      <TapOrDrag
        disabled={solved}
        itemsTitle="Thành phần máu"
        targetsTitle="Chức năng"
        items={items}
        targets={targets}
        onPlace={onPlace}
      />
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        {`Đã ghép ${count} / 4 cặp`}
      </Typography>
    </LevelShell>
  );
}
