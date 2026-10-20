"use client";

import { Box, Typography } from "@mui/material";
import { useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import CirculationSvg from "./CirculationSvg";
import { LEVEL_NAMES, PATH, ROUTE, ROUTE_ADVANCE } from "./content";

const POINTS = 10;
const MAX = ROUTE.length * POINTS;

export default function RouteLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);
  const finished = step >= ROUTE.length;
  const shown = Math.min(step, ROUTE.length - 1);
  const q = ROUTE[shown];

  const choose = (pick: string) => {
    if (finished) return;
    if (pick !== q.to) {
      session.addError();
      play("error");
      setFeedback({ tone: "error", text: `💡 ${q.hint}` });
      return;
    }
    session.award(POINTS);
    play("success");
    const next = step + 1;
    setStep(next);
    if (next === ROUTE.length) {
      setReached(PATH.length - 1);
      setFeedback({ tone: "success", text: "✨ Hồng Hồng đã hoàn thành cả hai vòng tuần hoàn!" });
    } else {
      setReached(reached + ROUTE_ADVANCE[step]);
      setFeedback({
        tone: "success",
        text: `✅ Đúng đường rồi! ${next === 2 ? "Tại phổi, máu nhận O₂ và thải CO₂." : "Đi tiếp nào!"}`,
      });
    }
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
        finished ? (
          <ModernButton onClick={finish} disabled={session.done}>
            Tiếp tục ➜
          </ModernButton>
        ) : null
      }
    >
      <Typography
        sx={{
          display: "inline-block",
          fontWeight: 700,
          px: 1.5,
          py: 0.5,
          mb: 1.5,
          borderRadius: 2,
          bgcolor: "var(--lh-selection-bg)",
        }}
      >
        {`🧭 NGÃ RẼ ${shown + 1} / ${ROUTE.length}`}
      </Typography>
      <CirculationSvg step={shown} reached={reached} complete={finished} />
      {finished ? (
        <Typography sx={{ fontWeight: 700, mt: 1.5 }}>
          Máu đã đi trọn hai vòng tuần hoàn!
        </Typography>
      ) : (
        <>
          <Typography sx={{ fontWeight: 600, mt: 1.5, mb: 1.5 }}>
            Từ <strong>{q.node}</strong>, máu đi đến đâu tiếp theo?
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
              gap: 1.25,
            }}
          >
            {q.opts.map((o) => (
              <ModernButton key={o} onClick={() => choose(o)}>
                {o}
              </ModernButton>
            ))}
          </Box>
        </>
      )}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1.5 }}>
        {["🫁 Nhận O₂ tại phổi", "🌿 Cung cấp O₂ ở cơ quan"].map((t) => (
          <Typography
            key={t}
            component="span"
            sx={{
              px: 1.25,
              py: 0.5,
              borderRadius: 2,
              bgcolor: "var(--lh-selection-bg)",
              fontSize: "0.9rem",
            }}
          >
            {t}
          </Typography>
        ))}
      </Box>
    </LevelShell>
  );
}
