"use client";

import { Box, Typography } from "@mui/material";
import { useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import TapOrDrag from "@/games/engine/TapOrDrag";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import BloodPartIcon from "./BloodPartIcon";
import {
  LEVEL_NAMES,
  REPAIR_GUIDE,
  REPAIR_HINT,
  REPAIR_INITIAL_ORDER,
  REPAIR_NEED_PLUGS,
  REPAIR_ORDER_PROMPT,
  REPAIR_PICK_FIRST,
  REPAIR_PLUGGED,
  REPAIR_PLUGS_GOAL,
  REPAIR_PROMPT,
  REPAIR_RIGHT,
  REPAIR_WOUND_HINT,
  REPAIR_WRONG_ORDER,
  REPAIR_WRONG_RED,
  REPAIR_WRONG_SUFFIX,
  REPAIR_WRONG_WHITE,
  clot,
} from "./content";

const MAX = 20;

const CELLS = [
  { id: "red", name: "Hồng cầu", icon: "rbc" },
  { id: "white", name: "Bạch cầu", icon: "wbc" },
  { id: "platelet", name: "Tiểu cầu", icon: "platelet" },
] as const;

const MOVES = [
  { symbol: "↑", name: "Đưa lên", delta: -1 },
  { symbol: "↓", name: "Đưa xuống", delta: 1 },
] as const;

export default function RepairVesselLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  const [plugs, setPlugs] = useState(0);
  const [order, setOrder] = useState<number[]>([...REPAIR_INITIAL_ORDER]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);

  const plugged = plugs >= REPAIR_PLUGS_GOAL;

  const onPlace = (cell: string) => {
    if (solved || plugged) return;
    if (cell !== "platelet") {
      session.addError();
      session.penalize(3);
      play("error");
      setFeedback({
        tone: "error",
        text: `🔍 ${cell === "red" ? REPAIR_WRONG_RED : REPAIR_WRONG_WHITE} ${REPAIR_WRONG_SUFFIX}`,
      });
      return;
    }
    const n = plugs + 1;
    setPlugs(n);
    play("success");
    setFeedback(n === REPAIR_PLUGS_GOAL ? { tone: "success", text: `🩹 ${REPAIR_PLUGGED}` } : null);
  };

  const move = (i: number, delta: number) => {
    const j = i + delta;
    if (solved || j < 0 || j >= order.length) return;
    setOrder((o) => {
      const next = [...o];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const check = () => {
    if (solved) return;
    if (!plugged) {
      setFeedback({ tone: "info", text: REPAIR_NEED_PLUGS });
      return;
    }
    if (order.every((v, i) => v === i)) {
      session.award(MAX);
      play("success");
      setSolved(true);
      setFeedback({ tone: "success", text: `✅ ${REPAIR_RIGHT}` });
    } else {
      session.addError();
      session.penalize(3);
      play("error");
      setFeedback({ tone: "error", text: `🔍 ${REPAIR_WRONG_ORDER} Hãy thử lại.` });
    }
  };

  const hint = () => {
    session.addHint();
    session.penalize(2);
    setFeedback({ tone: "info", text: `💡 ${REPAIR_HINT} (−2 điểm)` });
  };

  const finish = () => {
    const outcome = session.complete();
    if (outcome) onComplete(outcome);
  };

  return (
    <LevelShell
      title={LEVEL_NAMES[2]}
      step={3}
      total={3}
      errors={session.errors}
      hints={session.hints}
      feedback={feedback}
      actions={
        solved ? (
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
      <Typography color="text.secondary" sx={{ mb: 1 }}>
        {REPAIR_GUIDE}
      </Typography>
      <Typography sx={{ fontWeight: 700, mb: 1.5 }}>THAO TÁC • VÁ THÀNH MẠCH</Typography>
      <Typography sx={{ mb: 1.5 }}>{REPAIR_PROMPT}</Typography>
      <TapOrDrag
        disabled={solved || plugged}
        itemsTitle="Thành phần máu"
        targetsTitle="Thành mạch"
        items={CELLS.map((c) => ({
          id: c.id,
          label: c.name,
          icon: <BloodPartIcon part={c.icon} style={{ fontSize: 20 }} />,
        }))}
        targets={[
          {
            id: "wound",
            label: "Vết thương, thả hoặc chạm để đặt thành phần máu",
            filled: plugs > 0 ? `${plugs} tiểu cầu` : undefined,
            filledIcon:
              plugs > 0 ? (
                <span style={{ display: "inline-flex", gap: 4 }}>
                  {Array.from({ length: plugs }).map((_, i) => (
                    <BloodPartIcon key={i} part="platelet" style={{ fontSize: 20 }} />
                  ))}
                </span>
              ) : undefined,
            state: plugged ? "ok" : undefined,
          },
        ]}
        keepSelection
        onTargetWithoutPick={() => {
          if (!solved && !plugged) setFeedback({ tone: "info", text: REPAIR_PICK_FIRST });
        }}
        onPlace={onPlace}
      />
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        {`🩹 Vị trí đã được vá: ${plugs}/${REPAIR_PLUGS_GOAL}`}
      </Typography>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 1.5 }}>
        {REPAIR_WOUND_HINT}
      </Typography>
      <Typography sx={{ fontWeight: 700, mb: 1 }}>{REPAIR_ORDER_PROMPT}</Typography>
      <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1 }}>
        {order.map((v, i) => (
          <Box
            component="li"
            key={v}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              border: "2px solid var(--lh-border-subtle)",
              borderRadius: 2,
              p: 1,
            }}
          >
            <Typography sx={{ flex: 1 }}>
              <b>{i + 1}.</b> {clot[v]}
            </Typography>
            {MOVES.map((m) => (
              <Box
                key={m.symbol}
                component="button"
                type="button"
                aria-label={`${m.name}: ${clot[v]}`}
                disabled={solved || i + m.delta < 0 || i + m.delta >= order.length}
                onClick={() => move(i, m.delta)}
                sx={{
                  minWidth: 44,
                  minHeight: 44,
                  font: "inherit",
                  color: "text.primary",
                  bgcolor: "background.paper",
                  border: "2px solid var(--lh-border-subtle)",
                  borderRadius: 2,
                  cursor: "pointer",
                  "&:focus-visible": {
                    outline: "3px solid var(--lh-action-primary)",
                    outlineOffset: 2,
                  },
                  "&:disabled": { cursor: "default", opacity: 0.5 },
                }}
              >
                {m.symbol}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </LevelShell>
  );
}
