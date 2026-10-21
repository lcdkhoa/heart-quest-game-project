"use client";

import { Box, ButtonBase, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useAudio, useMusicScene } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import ModernPanel from "@/components/ModernPanel";
import PageContainer from "@/components/PageContainer";
import { CHAPTERS } from "@/content/chapters";
import { PageHeading } from "@/features/shell/RouteGuard";
import { shuffle } from "@/games/engine/rng";
import { useProgress, useProgressDispatch } from "@/storage/ProgressProvider";

import { useStageTimer } from "@/features/clock/useStageTimer";

const HINT_START = "Hãy chọn bảo vật đầu tiên!";
const HINT_DONE = "Xuất sắc! Tất cả ổ khóa đã được giải mã.";

export default function GateBoard({ rng = Math.random }: { rng?: () => number }) {
  const state = useProgress();
  if (state.status !== "ready") return null;
  return <Gate rng={rng} alreadySolved={state.progress.gateSolvedAt !== null} />;
}

function Gate({ rng, alreadySolved }: { rng: () => number; alreadySolved: boolean }) {
  const router = useRouter();
  const dispatch = useProgressDispatch();
  const { play } = useAudio();
  useMusicScene();

  // Lock (role) order is shuffled once per visit (spec Q18).
  const [order] = useState(() =>
    shuffle(
      CHAPTERS.map((_, i) => i),
      rng,
    ),
  );
  const [matched, setMatched] = useState<boolean[]>(() => CHAPTERS.map(() => alreadySolved));
  const [selected, setSelected] = useState(-1);
  const [hint, setHint] = useState(alreadySolved ? HINT_DONE : HINT_START);
  const persisted = useRef(alreadySolved);

  const allMatched = matched.every(Boolean);
  const running = !alreadySolved && !allMatched;
  const { getSliceFrom } = useStageTimer({ kind: "gate" }, running);

  const pickRelic = (i: number) => {
    setSelected(i);
    setHint(`Đã chọn ${CHAPTERS[i].relicName}. Hãy chọn đúng vai trò!`);
  };

  const pickLock = (i: number) => {
    if (matched[i]) return;
    if (selected < 0) {
      setHint("Hãy chọn bảo vật trước khi ghép!");
      return;
    }
    if (selected !== i) {
      play("error");
      setHint("Chưa đúng! Hãy suy nghĩ về vai trò của bảo vật và thử lại.");
      return;
    }
    const next = matched.map((m, k) => m || k === i);
    setMatched(next);
    setSelected(-1);
    play("success");
    if (next.every(Boolean)) {
      setHint(HINT_DONE);
      if (!persisted.current) {
        persisted.current = true;
        void dispatch({ type: "solveGate", fromMs: getSliceFrom() });
      }
    } else {
      setHint("Chính xác! Tiếp tục ghép bảo vật còn lại.");
    }
  };

  return (
    <PageContainer tier="content">
      <ModernPanel sx={{ borderTop: "4px solid var(--lh-relic-gold)" }}>
        <Box sx={{ display: "grid", gap: 2, justifyItems: "center", textAlign: "center" }}>
          <Typography
            variant="overline"
            sx={{ color: "var(--lh-blood-red)", fontWeight: 700, letterSpacing: "0.08em" }}
          >
            CỬA ẢI CUỐI CÙNG
          </Typography>
          <PageHeading sx={{ fontSize: { xs: "1.75rem", sm: "2.5rem" } }}>
            🔐 GIẢI MÃ{" "}
            <Box component="span" sx={{ color: "var(--lh-relic-gold)" }}>
              SỰ SỐNG
            </Box>
          </PageHeading>
          <Typography sx={{ color: "text.secondary", maxWidth: 560 }}>
            Chạm chọn một bảo vật, sau đó chạm vào đúng vai trò của nguồn sức mạnh đó.
          </Typography>

          <Box
            sx={{
              width: "100%",
              display: "grid",
              gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(3, minmax(0, 1fr))" },
              gap: 1.5,
            }}
          >
            {CHAPTERS.map((ch, i) => (
              <ButtonBase
                key={ch.slug}
                disabled={matched[i]}
                aria-pressed={selected === i}
                onClick={() => pickRelic(i)}
                sx={{
                  minHeight: 64,
                  px: 2,
                  py: 1.5,
                  gap: 1.5,
                  justifyContent: "flex-start",
                  borderRadius: 2,
                  border: "2px solid",
                  borderColor: selected === i ? "primary.main" : "var(--lh-relic-gold)",
                  backgroundColor: selected === i ? "action.selected" : "background.default",
                  fontWeight: 700,
                  textAlign: "left",
                  "&.Mui-disabled": { opacity: 0.5, color: "text.primary" },
                  "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "primary.main" },
                }}
              >
                <Box component="span" aria-hidden sx={{ fontSize: 32, lineHeight: 1 }}>
                  {ch.relicSymbol}
                </Box>
                <span>{ch.relicName}</span>
              </ButtonBase>
            ))}
          </Box>

          <Box sx={{ width: "100%", display: "grid", gap: 1.5 }}>
            {order.map((i) => (
              <ButtonBase
                key={i}
                data-testid="lock"
                onClick={() => pickLock(i)}
                aria-disabled={matched[i] || undefined}
                sx={{
                  minHeight: 56,
                  px: 2,
                  py: 1.25,
                  gap: 1.5,
                  justifyContent: "flex-start",
                  borderRadius: 2,
                  border: "2px solid",
                  borderColor: matched[i] ? "success.main" : "divider",
                  backgroundColor: matched[i] ? "action.hover" : "background.paper",
                  textAlign: "left",
                  cursor: matched[i] ? "default" : "pointer",
                  "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "primary.main" },
                }}
              >
                <Box component="span" aria-hidden sx={{ fontSize: 28, lineHeight: 1 }}>
                  {matched[i] ? CHAPTERS[i].relicSymbol : "🔒"}
                </Box>
                <Box component="span" sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
                  {CHAPTERS[i].relicRole}
                </Box>
                {matched[i] && (
                  <Box component="span" aria-hidden sx={{ color: "success.dark", fontWeight: 700 }}>
                    ✓
                  </Box>
                )}
              </ButtonBase>
            ))}
          </Box>

          <Typography role="status" sx={{ fontWeight: 700, minHeight: "1.5em" }}>
            {hint}
          </Typography>
          <ModernButton
            disabled={!allMatched}
            onClick={() => router.push("/kho-bau")}
            sx={{ minHeight: 44 }}
          >
            {allMatched ? "✨ MỞ CỔNG KHO BÁU" : "🔒 CHƯA ĐỦ MẬT MÃ"}
          </ModernButton>
        </Box>
      </ModernPanel>
    </PageContainer>
  );
}
