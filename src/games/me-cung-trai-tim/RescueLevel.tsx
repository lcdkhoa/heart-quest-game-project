"use client";

import { Box, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import TapOrDrag from "@/games/engine/TapOrDrag";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import {
  BODY_CELLS,
  GAS_PLACE_LABEL,
  GAS_TARGET_LABEL,
  GAS_TOKENS,
  GAS_WRONG,
  LEVEL_NAMES,
  PULSE_CYCLE_MS,
  PULSE_TARGET,
  PULSE_WINDOW,
  PULSE_WRONG,
  RESCUE_STAGES,
  RESCUE_WIN,
  type GasPlace,
} from "./content";

const POINTS = 10;
const MAX = RESCUE_STAGES.length * POINTS;
const ADVANCE_MS = 650;
const PULSE_TICK_MS = 80;
const OXYGEN = ["o2-0", "o2-1", "o2-2"] as const;

const pulseFraction = (start: number) => ((Date.now() - start) % PULSE_CYCLE_MS) / PULSE_CYCLE_MS;
const inWindow = (f: number) => f >= PULSE_WINDOW[0] && f <= PULSE_WINDOW[1];

export default function RescueLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  // 0-2: the three stages; 3: rescue complete.
  const [stage, setStage] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [gasDone, setGasDone] = useState<ReadonlySet<string>>(new Set());
  const [cellsDone, setCellsDone] = useState<readonly string[]>([]);
  const [pumps, setPumps] = useState(0);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const clearStage = (i: number, advance: boolean) => {
    session.award(POINTS);
    setCleared(i + 1);
    play("success");
    setFeedback({ tone: "success", text: RESCUE_STAGES[i].done });
    if (!advance) {
      setStage(i + 1);
      return;
    }
    timer.current = setTimeout(() => setStage(i + 1), ADVANCE_MS);
  };

  const placeGas = (itemId: string, targetId: string) => {
    const g = GAS_TOKENS.find((t) => t.id === itemId);
    if (!g || gasDone.has(g.id) || cleared > 0) return;
    if (targetId !== g.target) {
      session.addError();
      play("error");
      setFeedback({ tone: "error", text: `💡 ${GAS_WRONG} Bạn có thể thử lại!` });
      return;
    }
    const next = new Set(gasDone).add(g.id);
    setGasDone(next);
    if (next.size === GAS_TOKENS.length) clearStage(0, true);
    else {
      play("success");
      setFeedback({
        tone: "success",
        text: `✅ Chính xác! Còn ${GAS_TOKENS.length - next.size} bóng khí.`,
      });
    }
  };

  const placeOxygen = (_itemId: string, cellId: string) => {
    if (cellsDone.includes(cellId) || cleared > 1) return;
    const next = [...cellsDone, cellId];
    setCellsDone(next);
    if (next.length === BODY_CELLS.length) clearStage(1, true);
    else {
      play("success");
      setFeedback({ tone: "success", text: "✨ Tế bào đã nhận O₂ và khỏe lại!" });
    }
  };

  const pump = (ok: boolean) => {
    if (cleared > 2) return;
    if (!ok) {
      session.addError();
      play("error");
      setFeedback({ tone: "error", text: `💡 ${PULSE_WRONG}` });
      return;
    }
    const next = pumps + 1;
    setPumps(next);
    if (next === PULSE_TARGET) clearStage(2, false);
    else {
      play("success");
      setFeedback({
        tone: "success",
        text: `✅ Nhịp ${next}: hai tâm thất đẩy máu vào động mạch!`,
      });
    }
  };

  const finish = () => {
    const outcome = session.complete();
    if (outcome) onComplete(outcome);
  };

  const finished = stage >= RESCUE_STAGES.length;
  const current = RESCUE_STAGES[Math.min(stage, RESCUE_STAGES.length - 1)];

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
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          mb: 1.5,
        }}
      >
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: "0.85rem",
            px: 1.25,
            py: 0.5,
            borderRadius: 999,
            bgcolor: "var(--lh-quest-done-soft)",
            color: "var(--lh-quest-done)",
          }}
        >
          {`🚨 GIẢI CỨU CƠ THỂ · CHẶNG ${Math.min(stage + 1, 3)}/3`}
        </Typography>
        <Typography sx={{ fontWeight: 800, color: "var(--lh-blood-red)" }}>
          {`${cleared * POINTS}/${MAX} điểm`}
        </Typography>
      </Box>
      <Box
        component="ol"
        sx={{
          listStyle: "none",
          p: 0,
          m: 0,
          mb: 2,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 1,
        }}
      >
        {RESCUE_STAGES.map((s, i) => {
          const done = i < cleared;
          const active = i === stage;
          return (
            <Box
              component="li"
              key={s.tab}
              aria-current={active ? "step" : undefined}
              sx={{
                textAlign: "center",
                fontWeight: 700,
                fontSize: { xs: "0.8rem", sm: "0.9rem" },
                px: 1,
                py: 1,
                borderRadius: 2,
                border: "2px solid",
                borderColor: active
                  ? "var(--lh-relic-gold)"
                  : done
                    ? "var(--lh-quest-done-ring)"
                    : "var(--lh-border-subtle)",
                bgcolor: active
                  ? "var(--lh-relic-gold-soft)"
                  : done
                    ? "var(--lh-quest-done-soft)"
                    : "transparent",
              }}
            >
              {`${done ? "✅" : s.icon} ${s.tab}`}
            </Box>
          );
        })}
      </Box>

      {finished ? (
        <Box sx={{ textAlign: "center", py: 2 }}>
          <Typography aria-hidden="true" sx={{ fontSize: "2.5rem", mb: 1 }}>
            🫀 🩸 🏆
          </Typography>
          <Typography component="h3" sx={{ fontSize: "1.4rem", fontWeight: 900, mb: 1 }}>
            {RESCUE_WIN.title}
          </Typography>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{RESCUE_WIN.text}</Typography>
          <Typography
            sx={{
              display: "inline-block",
              fontWeight: 800,
              px: 2,
              py: 1,
              borderRadius: 2,
              bgcolor: "var(--lh-relic-gold-soft)",
              color: "var(--lh-relic-gold-text)",
              mb: 1.5,
            }}
          >
            🏅 +30 điểm · Huy hiệu Tiếp sức sự sống
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 680, mx: "auto" }}>
            {RESCUE_WIN.fact}
          </Typography>
        </Box>
      ) : (
        <>
          <Typography component="h3" sx={{ fontSize: "1.2rem", fontWeight: 900 }}>
            {current.title}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 1.5 }}>
            {current.sub}
          </Typography>
          {stage === 0 && (
            <>
              <TapOrDrag
                disabled={cleared > 0}
                itemsTitle="Bóng khí"
                targetsTitle="Nơi khí cần đến"
                items={GAS_TOKENS.filter((g) => !gasDone.has(g.id)).map((g) => ({
                  id: g.id,
                  label: `${g.gas} ${GAS_PLACE_LABEL[g.place]}`,
                  icon: g.place === "lung" ? "🫁" : "🩸",
                }))}
                targets={(["blood", "lung"] as GasPlace[]).map((p) => ({
                  id: p,
                  label: `${p === "blood" ? "🩸" : "🫁"} ${GAS_TARGET_LABEL[p]}`,
                }))}
                onPlace={placeGas}
                onTargetWithoutPick={() =>
                  setFeedback({ tone: "info", text: "Chạm một bóng khí O₂ hoặc CO₂ trước nhé!" })
                }
              />
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {`Đã trao đổi: ${gasDone.size}/${GAS_TOKENS.length} bóng khí.`}
              </Typography>
            </>
          )}
          {stage === 1 && (
            <>
              <TapOrDrag
                disabled={cleared > 1}
                itemsTitle="🩸 Hồng Hồng mang O₂"
                targetsTitle="Tế bào đang cần O₂"
                items={OXYGEN.slice(cellsDone.length).map((id) => ({
                  id,
                  label: "O₂",
                  icon: "💎",
                }))}
                targets={BODY_CELLS.map((c) => {
                  const ok = cellsDone.includes(c.id);
                  return {
                    id: c.id,
                    label: `${ok ? "😊" : "🥺"} ${c.name}`,
                    filled: ok ? "✅ Đã nhận O₂" : "⚠️ Đang cần O₂",
                    state: ok ? ("ok" as const) : undefined,
                  };
                })}
                onPlace={placeOxygen}
                onTargetWithoutPick={() =>
                  setFeedback({
                    tone: "info",
                    text: "Hãy chọn hoặc kéo một viên O₂ từ Hồng Hồng!",
                  })
                }
              />
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {`Đã tiếp sức: ${cellsDone.length}/${BODY_CELLS.length} tế bào.`}
              </Typography>
            </>
          )}
          {stage === 2 && <PulseStage pumps={pumps} onPump={pump} />}
        </>
      )}
    </LevelShell>
  );
}

interface PulseStageProps {
  pumps: number;
  onPump(inWindow: boolean): void;
}

/** A ring fills over one heartbeat; it turns green during the window when CO TIM counts. */
function PulseStage({ pumps, onPump }: PulseStageProps) {
  const start = useRef(0);
  const [fraction, setFraction] = useState(0);
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    start.current = Date.now();
    const id = setInterval(() => setFraction(pulseFraction(start.current)), PULSE_TICK_MS);
    return () => clearInterval(id);
  }, []);

  const active = inWindow(fraction);
  const press = () => {
    const ok = inWindow(pulseFraction(start.current));
    if (ok) {
      start.current = Date.now();
      setFraction(0);
      setBeat((b) => b + 1);
    }
    onPump(ok);
  };
  const pct = `${(fraction * 100).toFixed(2)}%`;
  const ring = active ? "var(--lh-feedback-success)" : "var(--lh-feedback-warning)";

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
        gap: 2.25,
        alignItems: "center",
      }}
    >
      <Box sx={{ textAlign: "center" }}>
        <Box
          key={beat}
          aria-hidden="true"
          sx={{
            fontSize: "4.5rem",
            lineHeight: 1,
            mb: 1.5,
            "@keyframes hq-beat": {
              "0%": { transform: "scale(1)" },
              "35%": { transform: "scale(1.25)" },
              "100%": { transform: "scale(1)" },
            },
            animation: beat > 0 ? "hq-beat 420ms ease-out" : "none",
            "@media (prefers-reduced-motion: reduce)": { animation: "none" },
          }}
        >
          💗
        </Box>
        <Box sx={{ display: "grid", gap: 0.75, fontWeight: 700 }}>
          <span>🔵 Tâm thất phải → Phổi</span>
          <span>🔴 Tâm thất trái → Cơ thể</span>
        </Box>
      </Box>
      <Box sx={{ display: "grid", justifyItems: "center", gap: 1.25 }}>
        <Box
          data-testid="pulse-ring"
          data-active={active}
          aria-hidden="true"
          sx={{
            width: 132,
            height: 132,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
          }}
          style={{ background: `conic-gradient(${ring} ${pct}, var(--lh-track) ${pct})` }}
        >
          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: "50%",
              bgcolor: "var(--lh-surface-card)",
              display: "grid",
              placeItems: "center",
              fontSize: "2.4rem",
            }}
          >
            💓
          </Box>
        </Box>
        <Typography
          aria-live="off"
          sx={{
            fontWeight: 800,
            color: active ? "var(--lh-feedback-success)" : "var(--lh-feedback-warning)",
          }}
        >
          {active ? "🟢 ĐẾN NHỊP!" : "🟠 Quan sát nhịp…"}
        </Typography>
        <ModernButton onClick={press} sx={{ minWidth: 220 }}>
          💗 CO TIM NGAY!
        </ModernButton>
        <Typography sx={{ fontWeight: 700 }}>{`Nhịp đúng: ${pumps}/${PULSE_TARGET}`}</Typography>
        <Typography color="text.secondary" sx={{ textAlign: "center" }}>
          Hai tâm thất co, đưa máu vào các động mạch tương ứng.
        </Typography>
      </Box>
    </Box>
  );
}
