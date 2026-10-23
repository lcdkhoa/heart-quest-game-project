"use client";

import { Box, ButtonBase, Typography } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useAudio, useMusicScene } from "@/audio/AudioProvider";
import { LockIcon } from "@/components/icons";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import ModernPanel from "@/components/ModernPanel";
import PageContainer from "@/components/PageContainer";
import { CHAPTERS } from "@/content/chapters";
import { BADGE_COLORS, BADGE_KINDS, BADGE_PATHS } from "@/features/certificate/badges";
import { useStageTimer } from "@/features/clock/useStageTimer";
import Confetti from "@/features/shell/Confetti";
import { PageHeading } from "@/features/shell/RouteGuard";
import { shuffle } from "@/games/engine/rng";
import { useProgress, useProgressDispatch } from "@/storage/ProgressProvider";
import { tokens } from "@/styles/color";
import CertificateReveal, { REVEAL_MS } from "./CertificateReveal";
import GateScene, { DOOR, EMBLEM_CENTER, EMBLEM_SLOTS, GATE_VIEWBOX } from "./GateScene";
import { useSparks } from "./useSparks";

const HINT_START = "Hãy chọn bảo vật đầu tiên!";
const HINT_DONE = "Xuất sắc! Tất cả ổ khóa đã được giải mã. Chạm vào cánh cổng để mở!";
const HINT_OPEN = "Cổng kho báu đã mở! Giấy chứng nhận của bạn đang bay ra…";

/** Pointer travel (px) before a press on a relic becomes a drag. */
const DRAG_THRESHOLD = 6;
const FLY_MS = 430;
/** The emblem flares this long after the last lock clicks open (once the relic has landed). */
const READY_DELAY_MS = 700;

const RELIC_COLORS = BADGE_KINDS.map((k) => BADGE_COLORS[k]);
/** Fairy dust shed by the pointer over the ready door. */
const DUST_COLORS = ["#F6D27A", "#FFF4C4", "#F7A8C4", "#A8D8F7"];

const shake = keyframes`
  0%, 100% { translate: 0; }
  20% { translate: -8px 0; }
  40% { translate: 7px 0; }
  60% { translate: -5px 0; }
  80% { translate: 3px 0; }
`;
const bob = keyframes`
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -3px; }
`;
const pop = keyframes`
  0% { transform: scale(.6); }
  60% { transform: scale(1.18); }
  100% { transform: scale(1); }
`;
const flow = keyframes`
  to { stroke-dashoffset: -1; }
`;

type HintKind = "" | "ok" | "err";
type Pt = { x: number; y: number };

const MEDAL_BG = `radial-gradient(circle at 35% 30%, ${tokens.premium[100]}, ${tokens.premium[300]} 60%, ${tokens.premium[500]})`;

function centerOf(el: Element | null | undefined): Pt | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function RelicGlyph({ index, size }: { index: number; size: number }) {
  return (
    <svg
      viewBox="-30 -30 60 60"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ display: "block", overflow: "visible" }}
    >
      <path d={BADGE_PATHS[BADGE_KINDS[index]]} fill="currentColor" />
    </svg>
  );
}

export default function GateBoard({ rng = Math.random }: { rng?: () => number }) {
  const state = useProgress();
  if (state.status !== "ready") return null;
  return (
    <Gate
      rng={rng}
      alreadySolved={state.progress.gateSolvedAt !== null}
      playerName={state.progress.player?.name ?? ""}
    />
  );
}

function Gate({
  rng,
  alreadySolved,
  playerName,
}: {
  rng: () => number;
  alreadySolved: boolean;
  playerName: string;
}) {
  const router = useRouter();
  const dispatch = useProgressDispatch();
  const { play } = useAudio();
  const reduced = useReducedMotion();
  const { canvas, burst } = useSparks();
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
  const [hint, setHint] = useState<{ text: string; kind: HintKind }>({
    text: alreadySolved ? HINT_DONE : HINT_START,
    kind: alreadySolved ? "ok" : "",
  });
  const [shaking, setShaking] = useState<{ lock: number; n: number } | null>(null);
  const [hover, setHover] = useState(-1);
  const [away, setAway] = useState(-1);
  const [ghost, setGhost] = useState<{ relic: number; at: Pt } | null>(null);
  // The gate stays shut until the player presses the door, even on a revisit.
  const [open, setOpen] = useState(false);
  const [reveal, setReveal] = useState<{ from: Pt | null } | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [beams, setBeams] = useState<{ i: number; d: string }[]>([]);
  const persisted = useRef(alreadySolved);

  const stageRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const socketRefs = useRef<(HTMLElement | null)[]>([]);
  const medalRefs = useRef<(HTMLElement | null)[]>([]);
  const drag = useRef<{ relic: number; start: Pt; dragging: boolean } | null>(null);
  const suppressClick = useRef(false);
  const timers = useRef<number[]>([]);

  const allMatched = matched.every(Boolean);
  const running = !alreadySolved && !allMatched;
  const { getSliceFrom } = useStageTimer({ kind: "gate" }, running);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = useCallback(
    (fn: () => void, ms: number) => {
      if (reduced || ms <= 0) {
        fn();
        return;
      }
      timers.current.push(window.setTimeout(fn, ms));
    },
    [reduced],
  );

  // ---- energy beams: filled socket → its emblem slot (wide layouts only) ----
  const measureBeams = useCallback(() => {
    const stage = stageRef.current;
    const gate = stage?.querySelector("[data-testid='gate-scene']");
    if (!stage || !gate) return;
    const box = stage.getBoundingClientRect();
    const g = gate.getBoundingClientRect();
    const next: { i: number; d: string }[] = [];
    matched.forEach((m, i) => {
      const a = centerOf(socketRefs.current[i]);
      if (!m || !a) return;
      const bx = g.left + (EMBLEM_SLOTS[i].x / GATE_VIEWBOX.width) * g.width - box.left;
      const by = g.top + (EMBLEM_SLOTS[i].y / GATE_VIEWBOX.height) * g.height - box.top;
      const ax = a.x - box.left;
      const ay = a.y - box.top;
      const mid = (ay + by) / 2;
      next.push({ i, d: `M${ax} ${ay - 28}C${ax} ${mid} ${bx} ${mid + 30} ${bx} ${by + 18}` });
    });
    setBeams(next);
  }, [matched]);

  useLayoutEffect(() => {
    measureBeams();
    window.addEventListener("resize", measureBeams);
    return () => window.removeEventListener("resize", measureBeams);
  }, [measureBeams]);

  // ---- ghost (the relic in flight) ----
  const moveGhost = (p: Pt, ms = 0, scale = 1.12) => {
    const el = ghostRef.current;
    if (!el) return;
    el.style.transition =
      ms && !reduced
        ? `left ${ms}ms cubic-bezier(.5,0,.3,1), top ${ms}ms cubic-bezier(.5,0,.3,1), scale ${ms}ms`
        : "none";
    el.style.left = `${p.x}px`;
    el.style.top = `${p.y}px`;
    el.style.scale = String(scale);
  };
  const flyHome = (relic: number) => {
    const home = centerOf(medalRefs.current[relic]);
    if (home) moveGhost(home, FLY_MS, 1);
    later(() => {
      setGhost(null);
      setAway(-1);
    }, FLY_MS);
  };

  const pickRelic = (i: number) => {
    if (selected === i) {
      setSelected(-1);
      setHint({ text: HINT_START, kind: "" });
      return;
    }
    setSelected(i);
    play("tap");
    setHint({ text: `Đã chọn ${CHAPTERS[i].relicName}. Hãy chọn đúng vai trò!`, kind: "" });
  };

  /**
   * Resolves a relic dropped (or tapped) onto a lock. Game state changes at once; only the
   * ghost's flight, the sparks and the doors are deferred to the next frames.
   */
  const attempt = (relic: number, lock: number, flying: boolean) => {
    const fly = (fn: (socket: Pt | null) => void) => {
      if (!flying) return;
      requestAnimationFrame(() => fn(centerOf(socketRefs.current[lock])));
    };
    setSelected(-1);
    if (relic !== lock) {
      play("error");
      setHint({ text: "Chưa đúng! Hãy suy nghĩ về vai trò của bảo vật và thử lại.", kind: "err" });
      setShaking((s) => ({ lock, n: (s?.n ?? 0) + 1 }));
      fly((socket) => {
        if (socket) moveGhost(socket, 280, 0.9);
        later(() => flyHome(relic), 300);
      });
      return;
    }
    const next = matched.map((m, k) => m || k === lock);
    setMatched(next);
    play("success");
    if (flying) {
      fly((socket) => {
        if (socket) moveGhost(socket, FLY_MS, 0.8);
        later(() => {
          setGhost(null);
          setAway(-1);
          if (socket) burst(socket.x, socket.y, RELIC_COLORS[lock]);
        }, FLY_MS);
      });
    } else {
      const socket = centerOf(socketRefs.current[lock]);
      if (socket) burst(socket.x, socket.y, RELIC_COLORS[lock]);
    }
    if (next.every(Boolean)) {
      setHint({ text: HINT_DONE, kind: "ok" });
      if (!persisted.current) {
        persisted.current = true;
        void dispatch({ type: "solveGate", fromMs: getSliceFrom() });
      }
      later(() => {
        const at = gatePoint(EMBLEM_CENTER);
        if (at) burst(at.x, at.y, "#F6D27A", 40, 1);
      }, READY_DELAY_MS);
    } else {
      setHint({ text: "Chính xác! Tiếp tục ghép bảo vật còn lại.", kind: "ok" });
    }
  };

  /** Viewport point of a gate-artwork point (viewBox units), or null before layout. */
  const gatePoint = (p: Pt): Pt | null => {
    const g = stageRef.current?.querySelector("[data-testid='gate-scene']");
    const r = g?.getBoundingClientRect();
    if (!r || !r.width) return null;
    return {
      x: r.left + (p.x / GATE_VIEWBOX.width) * r.width,
      y: r.top + (p.y / GATE_VIEWBOX.height) * r.height,
    };
  };

  const shedDust = (x: number, y: number) =>
    burst(x, y, DUST_COLORS[Math.floor(Math.random() * DUST_COLORS.length)], 4, 0.35);

  /** Door pressed: it swings open and the certificate scroll spins out of the doorway. */
  const openDoor = () => {
    if (open) return;
    setOpen(true);
    setCelebrate(true);
    setHint({ text: HINT_OPEN, kind: "ok" });
    play("fanfare");
    const emblem = gatePoint(EMBLEM_CENTER);
    if (emblem) burst(emblem.x, emblem.y, "#F6D27A", 70, 1.4);
    const issued = dispatch({ type: "issueCertificate" });
    setReveal({
      from: gatePoint({ x: DOOR.x + DOOR.width / 2, y: DOOR.y + DOOR.height / 2 }),
    });
    later(() => {
      void issued.then(() => router.push("/giay-chung-nhan"));
    }, REVEAL_MS);
  };

  const pickLock = (i: number) => {
    if (matched[i]) return;
    if (selected < 0) {
      setHint({ text: "Hãy chọn bảo vật trước khi ghép!", kind: "err" });
      setShaking((s) => ({ lock: i, n: (s?.n ?? 0) + 1 }));
      return;
    }
    // Launch the relic from the tray unless another one is still in the air.
    const from = centerOf(medalRefs.current[selected]);
    const flying = !ghost && from !== null;
    if (flying && from) {
      setGhost({ relic: selected, at: from });
      setAway(selected);
    }
    attempt(selected, i, flying);
  };

  // ---- drag ----
  const lockUnder = (p: Pt) => {
    const hit = document.elementFromPoint(p.x, p.y)?.closest<HTMLElement>("[data-lock]");
    const idx = hit ? Number(hit.dataset.lock) : -1;
    return idx >= 0 && !matched[idx] ? idx : -1;
  };
  const onRelicDown = (i: number) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (matched[i] || ghost || e.button > 0) return;
    drag.current = { relic: i, start: { x: e.clientX, y: e.clientY }, dragging: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onRelicMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const p = { x: e.clientX, y: e.clientY };
    if (!d.dragging) {
      if (Math.hypot(p.x - d.start.x, p.y - d.start.y) < DRAG_THRESHOLD) return;
      d.dragging = true;
      setSelected(d.relic);
      setHint({ text: `Đã chọn ${CHAPTERS[d.relic].relicName}. Hãy chọn đúng vai trò!`, kind: "" });
      setGhost({ relic: d.relic, at: p });
      setAway(d.relic);
      play("tap");
    }
    moveGhost(p);
    setHover(lockUnder(p));
  };
  const onRelicUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.dragging) return;
    suppressClick.current = true;
    window.setTimeout(() => (suppressClick.current = false), 0);
    setHover(-1);
    const lock = e.type === "pointerup" ? lockUnder({ x: e.clientX, y: e.clientY }) : -1;
    if (lock >= 0) attempt(d.relic, lock, true);
    else {
      setSelected(-1);
      setHint({ text: HINT_START, kind: "" });
      flyHome(d.relic);
    }
  };
  const onRelicClick = (i: number) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    pickRelic(i);
  };

  const choosing = selected >= 0;

  return (
    <PageContainer tier="stage">
      {canvas}
      {celebrate && <Confetti count={90} />}
      {reveal && <CertificateReveal from={reveal.from} name={playerName} />}
      <ModernPanel
        sx={{
          borderTop: "4px solid var(--lh-relic-gold)",
          overflow: "visible",
          userSelect: "none",
        }}
      >
        <Box sx={{ display: "grid", gap: 2, justifyItems: "center", textAlign: "center" }}>
          <Typography
            variant="overline"
            sx={{ color: "var(--lh-blood-red)", fontWeight: 700, letterSpacing: "0.08em" }}
          >
            CỬA ẢI CUỐI CÙNG
          </Typography>
          <PageHeading
            sx={{
              fontSize: { xs: "1.75rem", sm: "2.5rem" },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.5,
            }}
          >
            <Box
              component="svg"
              viewBox="0 0 24 24"
              aria-hidden
              sx={{
                width: "1em",
                height: "1em",
                flexShrink: 0,
                fill: "none",
                stroke: "var(--lh-relic-gold)",
                strokeWidth: 2.4,
                strokeLinecap: "round",
                strokeLinejoin: "round",
              }}
            >
              <path d="M5 21V11a7 7 0 0 1 14 0v10M3 21h18M9 21v-7a3 3 0 0 1 6 0v7" />
            </Box>
            <span>
              GIẢI MÃ{" "}
              {/* Text uses the darker gold: --lh-relic-gold is 2.7:1 on white (WCAG AA large text needs 3:1). */}
              <Box component="span" sx={{ color: "var(--lh-relic-gold-text)" }}>
                SỰ SỐNG
              </Box>
            </span>
          </PageHeading>
          <Typography sx={{ color: "text.secondary", maxWidth: 560 }}>
            Cánh cổng có ba ổ khóa, mỗi ổ ghi một vai trò. Kéo mỗi bảo vật vào đúng ổ khóa của nó
            (hoặc chạm bảo vật rồi chạm ổ khóa), rồi chạm vào cánh cổng để mở kho báu.
          </Typography>

          {/* ---- gate + locks ---- */}
          <Box
            ref={stageRef}
            sx={{ width: "100%", position: "relative", display: "grid", justifyItems: "center" }}
          >
            <GateScene
              lit={matched}
              open={open}
              ready={allMatched && !open}
              onOpen={openDoor}
              onDust={shedDust}
            />
            <Box
              component="svg"
              aria-hidden
              sx={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                overflow: "visible",
                zIndex: 2,
                display: { xs: "none", sm: open ? "none" : "block" },
              }}
            >
              {beams.map((b) => (
                <path
                  key={b.i}
                  d={b.d}
                  pathLength={1}
                  fill="none"
                  stroke={RELIC_COLORS[b.i]}
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeDasharray="0.006 0.022"
                  style={{
                    filter: `drop-shadow(0 0 6px ${RELIC_COLORS[b.i]})`,
                    animation: reduced ? undefined : `${flow} 6s linear infinite`,
                  }}
                />
              ))}
            </Box>

            <Box
              role="group"
              aria-label="Ba ổ khóa trên cổng"
              sx={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(3, minmax(0, 1fr))" },
                gap: { xs: 2, sm: 1.5 },
                mt: { xs: 2, sm: -0.75 },
              }}
            >
              {order.map((i) => {
                const done = matched[i];
                const isShaking = shaking?.lock === i;
                const color = RELIC_COLORS[i];
                return (
                  <ButtonBase
                    key={i}
                    data-testid="lock"
                    data-lock={i}
                    data-state={done ? "open" : "locked"}
                    onClick={() => pickLock(i)}
                    aria-disabled={done || undefined}
                    disableRipple
                    sx={{
                      position: "relative",
                      display: "grid",
                      minWidth: 0,
                      gap: 1,
                      borderRadius: "16px",
                      border: "2px dashed",
                      borderColor: tokens.neutral[300],
                      background: `linear-gradient(${tokens.neutral[0]}, ${tokens.neutral[50]})`,
                      cursor: done ? "default" : "pointer",
                      transition:
                        "border-color .2s, box-shadow .2s, transform .2s, background-color .3s",
                      // Desktop: socket sits on the top edge; phone: socket on the left.
                      justifyItems: { xs: "start", sm: "center" },
                      textAlign: { xs: "left", sm: "center" },
                      p: { xs: "14px 14px 14px 76px", sm: "34px 12px 14px" },
                      minHeight: { xs: 64, sm: 0 },
                      alignContent: "center",
                      "&.Mui-focusVisible": {
                        outline: "3px solid",
                        outlineColor: "primary.main",
                        outlineOffset: 3,
                      },
                      ...(choosing && !done && { borderColor: tokens.premium[300] }),
                      ...(hover === i && {
                        borderStyle: "solid",
                        borderColor: "var(--lh-relic-gold)",
                        backgroundColor: tokens.premium[100],
                        backgroundImage: "none",
                        transform: "translateY(-3px)",
                        boxShadow: `0 8px 18px -10px ${tokens.premium[700]}`,
                      }),
                      ...(isShaking && {
                        animation: `${shake} .45s`,
                        borderStyle: "solid",
                        borderColor: "error.main",
                        backgroundColor: tokens.error[50],
                        backgroundImage: "none",
                      }),
                      ...(done && {
                        borderStyle: "solid",
                        borderColor: color,
                        backgroundImage: "none",
                        backgroundColor: `color-mix(in srgb, ${color} 9%, ${tokens.neutral[0]})`,
                      }),
                      "@media (prefers-reduced-motion: reduce)": {
                        animation: "none",
                        transition: "none",
                        transform: "none",
                      },
                    }}
                    // Re-mount the shake animation on every wrong try.
                    data-shake={isShaking ? shaking?.n : undefined}
                    onAnimationEnd={() => setShaking((s) => (s?.lock === i ? null : s))}
                  >
                    <Box
                      component="span"
                      aria-hidden
                      sx={{
                        display: { xs: "none", sm: "block" },
                        position: "absolute",
                        top: -18,
                        left: "50%",
                        width: 2,
                        height: 26,
                        background: done
                          ? color
                          : `repeating-linear-gradient(${tokens.neutral[300]} 0 4px, transparent 4px 7px)`,
                      }}
                    />
                    <Box
                      component="span"
                      aria-hidden
                      ref={(el: HTMLElement | null) => {
                        socketRefs.current[i] = el;
                      }}
                      sx={{
                        position: "absolute",
                        top: { xs: "50%", sm: -28 },
                        left: { xs: 10, sm: "50%" },
                        translate: { xs: "0 -50%", sm: "-50% 0" },
                        width: { xs: 52, sm: 56 },
                        height: { xs: 52, sm: 56 },
                        borderRadius: "50%",
                        display: "grid",
                        placeItems: "center",
                        backgroundColor: tokens.neutral[100],
                        border: "3px solid",
                        borderColor: tokens.neutral[300],
                        color: "text.secondary",
                        transition:
                          "background-color .4s, border-color .4s, color .4s, box-shadow .4s",
                        ...(hover === i && {
                          borderColor: "var(--lh-relic-gold)",
                          boxShadow: `0 0 0 6px color-mix(in srgb, ${tokens.premium[500]} 25%, transparent)`,
                        }),
                        ...(isShaking && { borderColor: "error.main", color: "error.main" }),
                        ...(done && {
                          backgroundColor: color,
                          borderColor: `color-mix(in srgb, ${color} 70%, #000)`,
                          color: "#fff",
                          boxShadow: `0 0 0 6px color-mix(in srgb, ${color} 22%, transparent), 0 0 24px ${color}`,
                          "& > *": { animation: `${pop} .45s ease-out .4s both` },
                        }),
                      }}
                    >
                      {done ? <RelicGlyph index={i} size={26} /> : <LockIcon size={26} />}
                    </Box>
                    <Typography
                      component="span"
                      sx={{
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        color: done ? "success.main" : "text.secondary",
                      }}
                    >
                      {done ? "ĐÃ MỞ KHÓA" : "Ổ KHÓA"}
                    </Typography>
                    <Box
                      component="span"
                      sx={{
                        fontWeight: 600,
                        lineHeight: 1.4,
                        overflowWrap: "anywhere",
                        pt: { xs: 0, sm: 0.5 },
                      }}
                    >
                      {CHAPTERS[i].relicRole}
                    </Box>
                  </ButtonBase>
                );
              })}
            </Box>
          </Box>

          {/* ---- relic tray (gone once every relic sits in its lock) ---- */}
          {!allMatched && (
            <Box
              role="group"
              aria-label="Túi bảo vật"
              sx={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: { xs: 0.75, sm: 1.75 },
                px: { xs: 1, sm: 2.25 },
                py: 1.5,
                borderRadius: { xs: "20px", sm: "999px" },
                backgroundColor: tokens.neutral[50],
                border: "1px solid",
                borderColor: tokens.neutral[200],
                boxShadow: `0 3px 0 ${tokens.neutral[200]}`,
              }}
            >
              <Typography
                component="span"
                sx={{
                  width: "100%",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "text.secondary",
                  mb: -0.75,
                }}
              >
                TÚI BẢO VẬT
              </Typography>
              {CHAPTERS.map((ch, i) => {
                const used = matched[i];
                const isSel = selected === i;
                return (
                  <ButtonBase
                    key={ch.slug}
                    disabled={used}
                    disableRipple
                    aria-pressed={isSel}
                    onPointerDown={onRelicDown(i)}
                    onPointerMove={onRelicMove}
                    onPointerUp={onRelicUp}
                    onPointerCancel={onRelicUp}
                    onClick={() => onRelicClick(i)}
                    sx={{
                      display: "grid",
                      justifyItems: "center",
                      gap: 0.75,
                      width: { xs: 88, sm: 104 },
                      p: 0.5,
                      borderRadius: "14px",
                      touchAction: "none",
                      cursor: used ? "default" : "grab",
                      opacity: away === i ? 0.25 : 1,
                      "&.Mui-focusVisible": {
                        outline: "3px solid",
                        outlineColor: "primary.main",
                        outlineOffset: 3,
                      },
                      "&:hover .medal": used
                        ? undefined
                        : { transform: "translateY(-3px) scale(1.05)" },
                    }}
                  >
                    <Box
                      className="medal"
                      ref={(el: HTMLElement | null) => {
                        medalRefs.current[i] = el;
                      }}
                      sx={{
                        width: { xs: 56, sm: 64 },
                        height: { xs: 56, sm: 64 },
                        borderRadius: "50%",
                        display: "grid",
                        placeItems: "center",
                        transition: "transform .25s cubic-bezier(.3,1.6,.5,1), box-shadow .25s",
                        ...(used
                          ? {
                              backgroundColor: tokens.neutral[100],
                              border: `2px dashed ${tokens.neutral[300]}`,
                              color: "transparent",
                            }
                          : {
                              background: MEDAL_BG,
                              border: "3px solid var(--lh-relic-gold)",
                              color: RELIC_COLORS[i],
                              boxShadow: `0 4px 0 ${tokens.premium[700]}, inset 0 -4px 8px rgba(130,89,29,.25)`,
                              animation:
                                away === i ? "none" : `${bob} 3s ease-in-out ${i * -0.8}s infinite`,
                            }),
                        ...(isSel && {
                          transform: "translateY(-8px) scale(1.1)",
                          boxShadow: `0 10px 0 -2px ${tokens.premium[700]}, 0 0 0 6px color-mix(in srgb, ${tokens.premium[500]} 30%, transparent), 0 0 26px ${tokens.premium[500]}`,
                          animation: "none",
                        }),
                        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
                      }}
                    >
                      <RelicGlyph index={i} size={34} />
                    </Box>
                    <Box
                      component="span"
                      sx={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        fontSize: 13,
                        lineHeight: 1.25,
                        color: used
                          ? "text.disabled"
                          : isSel
                            ? tokens.premium[700]
                            : "text.primary",
                      }}
                    >
                      {ch.mapRelicName}
                    </Box>
                  </ButtonBase>
                );
              })}
            </Box>
          )}

          <Box aria-hidden sx={{ display: "flex", gap: 0.75 }}>
            {matched.map((m, k) => (
              <Box
                key={k}
                sx={{
                  width: 34,
                  height: 6,
                  borderRadius: "4px",
                  backgroundColor: m ? "var(--lh-relic-gold)" : tokens.neutral[200],
                  transition: "background-color .4s",
                }}
              />
            ))}
          </Box>

          <Typography
            role="status"
            sx={{
              fontWeight: 700,
              minHeight: "1.5em",
              color:
                hint.kind === "ok"
                  ? "success.main"
                  : hint.kind === "err"
                    ? "error.main"
                    : "text.primary",
            }}
          >
            {hint.text}
          </Typography>
        </Box>
      </ModernPanel>

      {ghost && (
        <Box
          ref={ghostRef}
          aria-hidden
          sx={{
            position: "fixed",
            zIndex: 1250,
            width: 64,
            height: 64,
            m: "-32px 0 0 -32px",
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            background: MEDAL_BG,
            border: "3px solid var(--lh-relic-gold)",
            color: RELIC_COLORS[ghost.relic],
            pointerEvents: "none",
            boxShadow: `0 14px 22px -8px rgba(66,45,14,.5), 0 0 22px ${tokens.premium[500]}`,
            scale: "1.12",
          }}
          style={{ left: ghost.at.x, top: ghost.at.y }}
        >
          <RelicGlyph index={ghost.relic} size={34} />
        </Box>
      )}
    </PageContainer>
  );
}
