"use client";

import { Box, Typography } from "@mui/material";
import { useState, type ChangeEvent } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import { FIXES, LEVEL_NAMES } from "./content";

const POINTS = 10;
const MAX = FIXES.length * POINTS;

export default function FixMapLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  const [fixed, setFixed] = useState<ReadonlySet<number>>(new Set());
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);
  const finished = fixed.size === FIXES.length;

  const choose = (i: number, value: string) => {
    if (!value || fixed.has(i)) return;
    const f = FIXES[i];
    if (value === f.right) {
      session.award(POINTS);
      const next = new Set(fixed).add(i);
      setFixed(next);
      play("success");
      setFeedback({
        tone: "success",
        text:
          next.size === FIXES.length
            ? "✨ Bản đồ đã được khôi phục! Máu lưu thông đúng chiều rồi!"
            : `✅ ${f.reason}`,
      });
    } else {
      session.addError();
      play("error");
      setFeedback({ tone: "error", text: `💡 Chưa đúng! ${f.reason}` });
    }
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
        finished ? (
          <ModernButton onClick={finish} disabled={session.done}>
            Tiếp tục ➜
          </ModernButton>
        ) : null
      }
    >
      <Typography sx={{ fontWeight: 700, mb: 0.5 }}>🛠️ KHÔI PHỤC 3 ĐƯỜNG MẠCH</Typography>
      <Typography color="text.secondary" sx={{ mb: 1.5 }}>
        Chạm vào lựa chọn đúng để sửa từng lỗi. Không cần kéo thả hay xếp thẻ!
      </Typography>
      <Box sx={{ display: "grid", gap: 1.4 }}>
        {FIXES.map((f, i) => {
          const done = fixed.has(i);
          return (
            <Box
              key={f.label}
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr auto" },
                gap: 1.5,
                alignItems: "center",
                border: "2px solid",
                borderColor: done ? "var(--lh-feedback-success)" : "var(--lh-border-subtle)",
                borderRadius: 2,
                p: 1.6,
              }}
            >
              <Box>
                <Typography component="b" sx={{ display: "block", fontWeight: 700 }}>
                  {`${done ? "✅" : "⚠️"} LỖI ${i + 1}: ${f.label}`}
                </Typography>
                <Typography component="span" sx={{ color: "var(--lh-feedback-error)" }}>
                  {`Bản đồ sai: ${f.wrong}`}
                </Typography>
              </Box>
              <Box
                component="select"
                aria-label={`Sửa lỗi ${i + 1}`}
                value={done ? f.right : ""}
                disabled={done}
                onChange={(e: ChangeEvent<HTMLSelectElement>) => choose(i, e.target.value)}
                sx={{
                  minHeight: 44,
                  maxWidth: "100%",
                  width: { xs: "100%", sm: 225 },
                  px: 1.2,
                  border: "2px solid var(--lh-action-primary)",
                  borderRadius: 1.5,
                  fontWeight: 700,
                  fontSize: "1rem",
                  color: "var(--lh-text-primary)",
                  bgcolor: "var(--lh-surface-card)",
                }}
              >
                <option value="">— Chọn cách sửa —</option>
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </Box>
            </Box>
          );
        })}
      </Box>
      <Typography color="text.secondary" sx={{ mt: 1.5 }}>
        {`Đã sửa ${fixed.size} / ${FIXES.length} lỗi · Đúng mỗi lỗi +10 điểm`}
      </Typography>
    </LevelShell>
  );
}
