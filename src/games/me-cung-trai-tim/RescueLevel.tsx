"use client";

import { ArrowIcon, CheckIcon, HeartIcon, HelpIcon, StarIcon } from "@/components/icons";
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import ModernDialog from "@/components/ModernDialog";
import ModernSnackbar from "@/components/ModernSnackbar";
import LevelShell, { type LevelFeedback } from "@/games/engine/LevelShell";
import type { LevelProps } from "@/games/engine/types";
import { useLevelSession } from "@/games/engine/useLevelSession";
import AlveolusStage from "./AlveolusStage";
import HeartbeatStage from "./HeartbeatStage";
import TissueStage from "./TissueStage";
import { LEVEL_NAMES, RESCUE_STAGES, RESCUE_WIN, WRONG_TEXT } from "./content";
import type { RescueStageProps } from "./rescueParts";

const POINTS = 10;
const MAX = RESCUE_STAGES.length * POINTS;
const ADVANCE_MS = 2200;
const TOAST_MS = 4000;
const STAGES: readonly ComponentType<RescueStageProps>[] = [
  AlveolusStage,
  TissueStage,
  HeartbeatStage,
];

export default function RescueLevel({ onComplete }: LevelProps) {
  const session = useLevelSession(MAX);
  const { play } = useAudio();
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down("sm"));
  // 0-2: the three stages; 3: rescue complete.
  const [stage, setStage] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [step, setStep] = useState(0);
  // The "Cách chơi" dialog opens by itself the first time each stage starts.
  const [help, setHelp] = useState(true);
  const [feedback, setFeedback] = useState<LevelFeedback | null>(null);
  // Counts wrong moves so the toast replays on each one.
  const [toast, setToast] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const onWrong = useCallback(() => {
    session.addError();
    play("error");
    setToast((t) => (t ?? 0) + 1);
  }, [session, play]);

  const onClear = useCallback(() => {
    const i = stage;
    session.award(POINTS);
    setCleared(i + 1);
    play("success");
    setToast(null);
    setFeedback({ tone: "success", text: RESCUE_STAGES[i].done });
    timer.current = setTimeout(() => {
      setStage(i + 1);
      setStep(0);
      if (i + 1 < RESCUE_STAGES.length) setHelp(true);
    }, ADVANCE_MS);
  }, [stage, session, play]);

  const finish = () => {
    const outcome = session.complete();
    if (outcome) onComplete(outcome);
  };

  const finished = stage >= RESCUE_STAGES.length;
  const current = RESCUE_STAGES[Math.min(stage, RESCUE_STAGES.length - 1)];
  const stageDone = cleared > stage;
  const Stage = STAGES[stage];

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
          <ModernButton onClick={finish} disabled={session.done} withArrow>
            Tiếp tục
          </ModernButton>
        ) : null
      }
    >
      <Box
        component="ol"
        aria-label="Các chặng giải cứu"
        sx={{
          listStyle: "none",
          p: 0,
          m: 0,
          mb: 1.5,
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
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: { xs: 1, sm: 1.5 },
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
                opacity: active || done ? 1 : 0.7,
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: { xs: 28, sm: 36 },
                  height: { xs: 28, sm: 36 },
                  flexShrink: 0,
                  borderRadius: "50%",
                  overflow: "hidden",
                  color: "var(--lh-feedback-success)",
                }}
              >
                {done ? (
                  <CheckIcon size={26} />
                ) : (
                  <Box
                    component="img"
                    src={s.image}
                    alt=""
                    sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                )}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: "0.78rem", sm: "0.92rem" },
                    lineHeight: 1.2,
                  }}
                >
                  {s.tab}
                </Typography>
                <Typography
                  sx={{
                    display: { xs: "none", sm: "block" },
                    fontSize: "0.78rem",
                    color: "text.secondary",
                    lineHeight: 1.2,
                  }}
                >
                  {s.sub}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 2 }}>
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: "0.85rem",
            whiteSpace: "nowrap",
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
          }}
        >
          <HeartIcon size={18} sx={{ color: "var(--lh-blood-red)" }} />
          Sinh lực cơ thể
        </Typography>
        <Box
          role="progressbar"
          aria-label="Sinh lực cơ thể"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((cleared / RESCUE_STAGES.length) * 100)}
          sx={{
            flex: 1,
            height: 12,
            borderRadius: 999,
            bgcolor: "var(--lh-track)",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, var(--lh-blood-red), var(--lh-feedback-success))",
              transition: "width 0.8s ease-out",
              "@media (prefers-reduced-motion: reduce)": { transition: "none" },
            }}
            style={{ width: `${(cleared / RESCUE_STAGES.length) * 100}%` }}
          />
        </Box>
        <Typography sx={{ fontWeight: 800, color: "var(--lh-blood-red)", whiteSpace: "nowrap" }}>
          {`${cleared * POINTS}/${MAX} điểm`}
        </Typography>
      </Box>

      {finished ? (
        <Box sx={{ textAlign: "center", py: 2 }}>
          <Box
            aria-hidden="true"
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 1,
              mb: 1,
              color: "var(--lh-relic-gold-text)",
            }}
          >
            {RESCUE_STAGES.map((s) => (
              <Box
                key={s.tab}
                component="img"
                src={s.image}
                alt=""
                sx={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover" }}
              />
            ))}
            <StarIcon size={36} />
          </Box>
          <Typography component="h3" sx={{ fontSize: "1.4rem", fontWeight: 900, mb: 1.5 }}>
            {RESCUE_WIN.title}
          </Typography>
          <Typography
            sx={{
              display: "inline-block",
              fontWeight: 800,
              px: 2,
              py: 1,
              borderRadius: 2,
              bgcolor: "var(--lh-relic-gold-soft)",
              color: "var(--lh-relic-gold-text)",
              mb: 2,
            }}
          >
            <StarIcon size={18} sx={{ verticalAlign: "-3px", mr: 0.75 }} />
            {`+${cleared * POINTS} điểm · Huy hiệu Tiếp sức sự sống`}
          </Typography>
          <Box
            component="ul"
            sx={{
              listStyle: "none",
              p: 0,
              m: 0,
              mx: "auto",
              maxWidth: 680,
              display: "grid",
              gap: 1,
              textAlign: "left",
            }}
          >
            {RESCUE_WIN.facts.map((f) => (
              <Box
                component="li"
                key={f}
                sx={{
                  px: 1.75,
                  py: 1.25,
                  borderRadius: 2,
                  bgcolor: "var(--lh-surface-page)",
                  border: "1px solid var(--lh-border-subtle)",
                  fontWeight: 600,
                }}
              >
                {f}
              </Box>
            ))}
          </Box>
        </Box>
      ) : (
        <>
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              alignItems: "flex-start",
              p: 1.5,
              mb: 1.5,
              borderRadius: 3,
              bgcolor: "var(--lh-surface-page)",
              border: "1px solid var(--lh-border-subtle)",
            }}
          >
            <Box
              component="img"
              src="/images/hong-hong-cutout.webp"
              alt=""
              sx={{ width: { xs: 48, sm: 64 }, height: "auto", flexShrink: 0 }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                <Typography component="h3" sx={{ fontSize: "1.1rem", fontWeight: 900, flex: 1 }}>
                  {current.title}
                </Typography>
                <ModernButton
                  buttonVariant="secondary"
                  size="small"
                  startIcon={<HelpIcon size={18} />}
                  onClick={() => setHelp(true)}
                >
                  Cách chơi
                </ModernButton>
              </Box>
              <Typography aria-live="polite" color="text.secondary" sx={{ mt: 0.5 }}>
                {stageDone ? current.done : current.intro}
              </Typography>
              <Box
                component="ol"
                sx={{ m: 0, mt: 1, p: 0, listStyle: "none", display: "grid", gap: 0.5 }}
              >
                {current.steps.map((s, i) => {
                  const ok = stageDone || i < step;
                  const now = !stageDone && i === step;
                  return (
                    <Box
                      component="li"
                      key={s}
                      aria-current={now ? "step" : undefined}
                      sx={{
                        display: "flex",
                        gap: 1,
                        fontSize: "0.9rem",
                        fontWeight: now ? 800 : 500,
                        color: ok
                          ? "var(--lh-feedback-success)"
                          : now
                            ? "text.primary"
                            : "text.secondary",
                        px: 1,
                        py: 0.5,
                        borderRadius: 1.5,
                        bgcolor: now ? "var(--lh-relic-gold-soft)" : "transparent",
                      }}
                    >
                      <Box
                        component="span"
                        aria-hidden="true"
                        sx={{ display: "inline-flex", minWidth: 20, alignItems: "center" }}
                      >
                        {ok ? <CheckIcon size={18} /> : now ? <ArrowIcon size={18} /> : `${i + 1}.`}
                      </Box>
                      <span>{s}</span>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>
          <Stage
            key={stage}
            paused={help || stageDone}
            compact={compact}
            onWrong={onWrong}
            onStep={setStep}
            onClear={onClear}
          />
        </>
      )}

      <ModernDialog
        open={help && !finished}
        onClose={() => setHelp(false)}
        title={`Cách chơi · ${current.tab}`}
        footer={
          <ModernButton onClick={() => setHelp(false)}>Mình hiểu rồi, chơi thôi!</ModernButton>
        }
      >
        <Box component="ol" sx={{ m: 0, pl: 2.5, display: "grid", gap: 1 }}>
          {current.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </Box>
        <Typography sx={{ mt: 1.5, fontWeight: 600 }}>{current.tip}</Typography>
      </ModernDialog>

      <ModernSnackbar
        key={toast ?? 0}
        open={toast !== null}
        message={WRONG_TEXT}
        severity="error"
        autoHideDuration={TOAST_MS}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        showClose
        onClose={() => setToast(null)}
      />
    </LevelShell>
  );
}
