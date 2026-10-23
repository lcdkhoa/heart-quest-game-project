"use client";

import { LightbulbIcon } from "@/components/icons";
import { Typography } from "@mui/material";
import { useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import ReorderList from "@/games/engine/ReorderList";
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
import WoundScene, { type BleedingLevel, bleedingLevel } from "./WoundScene";

const MAX = 20;

const CELLS = [
  { id: "red", name: "Hồng cầu", icon: "rbc" },
  { id: "white", name: "Bạch cầu", icon: "wbc" },
  { id: "platelet", name: "Tiểu cầu", icon: "platelet" },
] as const;

const BLEEDING_TEXT: Record<BleedingLevel, string> = {
  strong: "máu đang chảy mạnh",
  medium: "máu chảy vừa",
  light: "máu chỉ còn rỉ nhẹ",
  stopped: "máu đã ngừng chảy",
};

export default function RepairVesselLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  const [plugs, setPlugs] = useState(0);
  const [order, setOrder] = useState<number[]>([...REPAIR_INITIAL_ORDER]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);
  const [rejects, setRejects] = useState(0);

  const plugged = plugs >= REPAIR_PLUGS_GOAL;

  const onPlace = (cell: string) => {
    if (solved || plugged) return;
    if (cell !== "platelet") {
      session.addError();
      session.penalize(3);
      play("error");
      setRejects((n) => n + 1);
      setFeedback({
        tone: "error",
        text: `${cell === "red" ? REPAIR_WRONG_RED : REPAIR_WRONG_WHITE} ${REPAIR_WRONG_SUFFIX}`,
      });
      return;
    }
    const n = plugs + 1;
    setPlugs(n);
    play("success");
    setFeedback(n === REPAIR_PLUGS_GOAL ? { tone: "success", text: `${REPAIR_PLUGGED}` } : null);
  };

  const move = (from: number, to: number) => {
    if (solved || to < 0 || to >= order.length || from === to) return;
    setOrder((o) => {
      const next = [...o];
      const [v] = next.splice(from, 1);
      next.splice(to, 0, v);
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
      setFeedback({ tone: "success", text: `${REPAIR_RIGHT}` });
    } else {
      session.addError();
      session.penalize(3);
      play("error");
      setFeedback({ tone: "error", text: `${REPAIR_WRONG_ORDER} Hãy thử lại.` });
    }
  };

  const hint = () => {
    session.addHint();
    session.penalize(2);
    setFeedback({ tone: "info", text: `${REPAIR_HINT} (−2 điểm)` });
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
          <ModernButton onClick={finish} disabled={session.done} withArrow>
            Tiếp tục
          </ModernButton>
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
      <Typography color="text.secondary" sx={{ mb: 1 }}>
        {REPAIR_GUIDE}
      </Typography>
      <Typography sx={{ fontWeight: 700, mb: 1.5 }}>THAO TÁC • VÁ THÀNH MẠCH</Typography>
      <Typography sx={{ mb: 1.5 }}>{REPAIR_PROMPT}</Typography>
      <TapOrDrag
        layout="scene"
        disabled={solved || plugged}
        itemsTitle="Thành phần máu"
        targetsTitle="Thành mạch"
        items={CELLS.map((c) => ({
          id: c.id,
          label: c.name,
          icon: <BloodPartIcon part={c.icon} style={{ fontSize: 44 }} />,
        }))}
        targets={[
          {
            id: "wound",
            label: "Vết thương, thả hoặc chạm để đặt thành phần máu",
            filled: `lượt vá ${plugs}/${REPAIR_PLUGS_GOAL}, ${BLEEDING_TEXT[bleedingLevel(plugs, REPAIR_PLUGS_GOAL)]}`,
            state: plugged ? "ok" : undefined,
          },
        ]}
        renderTarget={(_, { over, armed }) => (
          <WoundScene
            plugs={plugs}
            goal={REPAIR_PLUGS_GOAL}
            fibrin={solved}
            over={over}
            armed={armed && !plugged}
            rejectSignal={rejects}
          />
        )}
        keepSelection
        onTargetWithoutPick={() => {
          if (!solved && !plugged) setFeedback({ tone: "info", text: REPAIR_PICK_FIRST });
        }}
        onPlace={onPlace}
      />
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        {`Lượt vá: ${plugs}/${REPAIR_PLUGS_GOAL}`}
      </Typography>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 1.5 }}>
        {REPAIR_WOUND_HINT}
      </Typography>
      <Typography sx={{ fontWeight: 700, mb: 0.5 }}>{REPAIR_ORDER_PROMPT}</Typography>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 1 }}>
        Kéo từng bước lên hoặc xuống (trên điện thoại: chạm giữ rồi kéo), hoặc bấm nút mũi tên lên,
        mũi tên xuống.
      </Typography>
      <ReorderList
        items={order.map((v) => ({ key: String(v), label: clot[v] }))}
        onMove={move}
        disabled={solved}
      />
    </LevelShell>
  );
}
