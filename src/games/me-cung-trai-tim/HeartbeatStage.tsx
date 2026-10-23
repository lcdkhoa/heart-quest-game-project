"use client";

import { CheckIcon, PlayIcon } from "@/components/icons";
import { Box, Typography } from "@mui/material";
import { keyframes } from "@mui/system";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import ModernButton from "@/components/ModernButton";
import {
  BEATS_TO_WIN,
  HEART_CYCLE_S,
  HEART_HIT_WINDOW_S,
  HEART_LEAD_S,
  HEART_PHASES,
  HEART_SLOWDOWN,
  heartPhaseOffset,
  type HeartPhaseId,
} from "./content";
import { FlowLabel, PointerHand, sceneSx, useLater, type RescueStageProps } from "./rescueParts";

type Lane = Exclude<HeartPhaseId, "dan">;

const BG = "/images/rescue/nhip-tim.webp";
const SEGS = HEART_PHASES.map((p) => ({
  ...p,
  off: heartPhaseOffset(p.id),
  dur: p.sec * HEART_SLOWDOWN,
}));
const CYCLE_S = HEART_CYCLE_S;
const LEAD_S = HEART_LEAD_S;
const HIT_WINDOW_S = HEART_HIT_WINDOW_S;
const laneOffset = heartPhaseOffset;
const SPEED = 110;
const NEED = BEATS_TO_WIN * 2;
const SEG_FILL: Record<HeartPhaseId, string> = {
  nhi: "#f0a0b4",
  that: "#d23a3a",
  dan: "#d8d1c4",
};

const sqA = keyframes`35% { transform: scale(0.92, 0.82); }`;
const sqV = keyframes`35% { transform: scale(0.9, 0.86); }`;
const jet = keyframes`15% { opacity: 1; } 100% { opacity: 0; transform: translateY(-22px); }`;

interface Judge {
  text: string;
  color: string;
  key: number;
}

/** ECG trace offset (px, up is negative) `dt` seconds after a nhĩ or thất beat. */
function ecg(lane: Lane, dt: number): number {
  if (dt < 0 || dt > 0.5) return 0;
  if (lane === "nhi") return dt < 0.18 ? -10 * Math.sin((Math.PI * dt) / 0.18) : 0;
  if (dt < 0.04) return (8 * dt) / 0.04;
  if (dt < 0.09) return 8 - (58 * (dt - 0.04)) / 0.05;
  if (dt < 0.14) return -50 + (66 * (dt - 0.09)) / 0.05;
  if (dt < 0.18) return 16 - (16 * (dt - 0.14)) / 0.04;
  if (dt > 0.3) return -9 * Math.sin((Math.PI * (dt - 0.3)) / 0.2);
  return 0;
}

/**
 * Chặng 3: a rhythm track scrolls the cardiac cycle (nhĩ co, thất co, dãn chung) towards a line;
 * press Nhĩ co / Thất co as each block reaches it. Three full cycles win.
 */
export default function HeartbeatStage({
  paused,
  compact,
  onWrong,
  onStep,
  onClear,
}: RescueStageProps) {
  const reduced = useReducedMotion();
  const later = useLater();
  const box = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [now, setNow] = useState(0);
  const [hits, setHits] = useState(0);
  const [marks, setMarks] = useState<Record<string, "hit" | "miss">>({});
  const [beats, setBeats] = useState<{ lane: Lane; t: number }[]>([]);
  const [judge, setJudge] = useState<Judge | null>(null);
  const [cue, setCue] = useState<Lane | null>(null);
  const [ecgPts, setEcgPts] = useState("");
  const start = useRef(0);
  const beatsRef = useRef(beats);
  const trace = useRef<{ x0: number; pts: string[]; last: number }>({ x0: 0, pts: [], last: 0 });

  const hitX = compact ? 150 : 96;
  const e0 = compact ? 108 : 16;
  const ew = compact ? 424 : 608;

  const say = useCallback((text: string, color: string) => {
    setJudge((j) => ({ text, color, key: (j?.key ?? 0) + 1 }));
  }, []);

  const clock = useCallback(() => (performance.now() - start.current) / 1000, []);

  // Frame loop: scroll the track, mark blocks that slid past untouched, sweep the ECG.
  useEffect(() => {
    if (!running || paused) return;
    let raf = 0;
    const frame = () => {
      const t = clock();
      setNow(t);
      const k = Math.floor((t - LEAD_S - HIT_WINDOW_S) / CYCLE_S);
      setMarks((m) => {
        let next = m;
        for (let kk = Math.max(0, k - 1); kk <= k; kk++)
          for (const lane of ["nhi", "that"] as Lane[]) {
            const key = `${kk}-${lane}`;
            if (!next[key] && t - (LEAD_S + kk * CYCLE_S + laneOffset(lane)) > HIT_WINDOW_S) {
              next = { ...next, [key]: "miss" };
              // Letting a block pass is only a missed beat, not an error.
              say("Lỡ nhịp", "var(--lh-text-secondary)");
            }
          }
        return next;
      });
      // First cycle only: light up the button to press while its block is on the line.
      const live = (["nhi", "that"] as Lane[]).find(
        (lane) => Math.abs(t - (LEAD_S + laneOffset(lane))) <= HIT_WINDOW_S,
      );
      setCue(live ?? null);
      // ECG sweeps left to right and restarts at the edge.
      const tr = trace.current;
      tr.x0 += (t - tr.last) * 140;
      tr.last = t;
      if (tr.x0 > ew - 20) {
        tr.x0 = 0;
        tr.pts = [];
      }
      const y = beatsRef.current.reduce((sum, b) => sum + ecg(b.lane, t - b.t), 0);
      tr.pts.push(`${(e0 + 10 + tr.x0).toFixed(1)},${(484 + y).toFixed(1)}`);
      setEcgPts(tr.pts.join(" "));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running, paused, say, clock, e0, ew]);

  // Which button the student needs next decides the highlighted step.
  const nextLane = (): Lane => {
    const k = Math.max(0, Math.floor((now - LEAD_S - HIT_WINDOW_S) / CYCLE_S));
    for (let kk = k; kk <= k + 1; kk++)
      for (const lane of ["nhi", "that"] as Lane[]) {
        if (
          !marks[`${kk}-${lane}`] &&
          LEAD_S + kk * CYCLE_S + laneOffset(lane) + HIT_WINDOW_S >= now
        )
          return lane;
      }
    return "nhi";
  };
  const step = finished ? 3 : !running ? 0 : nextLane() === "nhi" ? 1 : 2;
  useEffect(() => onStep(step), [step, onStep]);

  const begin = () => {
    if (running || finished || paused) return;
    start.current = performance.now();
    trace.current = { x0: 0, pts: [], last: 0 };
    setEcgPts("");
    setNow(0);
    setRunning(true);
  };

  const press = useCallback(
    (lane: Lane) => {
      if (!running || finished || paused) return;
      const t = clock();
      const off = laneOffset(lane);
      const k = Math.round((t - LEAD_S - off) / CYCLE_S);
      const due = LEAD_S + k * CYCLE_S + off;
      const key = `${k}-${lane}`;
      if (k < 0 || Math.abs(t - due) > HIT_WINDOW_S || marks[key]) {
        say("Lệch nhịp", "var(--lh-feedback-error)");
        onWrong();
        return;
      }
      setMarks((m) => ({ ...m, [key]: "hit" }));
      const nextBeats = [...beatsRef.current.slice(-6), { lane, t }];
      beatsRef.current = nextBeats;
      setBeats(nextBeats);
      say(Math.abs(t - due) < 0.12 ? "Tuyệt!" : "Tốt!", "var(--lh-feedback-success)");
      const n = hits + 1;
      setHits(n);
      if (n >= NEED) {
        later(() => {
          setRunning(false);
          setFinished(true);
          setCue(null);
          onClear();
        }, 600);
      }
    },
    [running, finished, paused, marks, hits, onWrong, onClear, say, later, clock],
  );

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "f" || e.key === "F") press("nhi");
      if (e.key === "j" || e.key === "J") press("that");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [press]);

  const last = beats[beats.length - 1];
  const lastOf = (lane: Lane) => [...beats].reverse().find((b) => b.lane === lane);
  const nhiBeat = lastOf("nhi");
  const thatBeat = lastOf("that");

  // Track blocks visible around the line.
  const blocks: { key: string; x: number; w: number; id: HeartPhaseId; mark?: "hit" | "miss" }[] =
    [];
  const kMin = Math.max(0, Math.floor((now - LEAD_S - 2) / CYCLE_S));
  const kMax = Math.ceil((now - LEAD_S + 6) / CYCLE_S);
  for (let k = kMin; k <= kMax; k++)
    for (const s of SEGS) {
      const x = hitX + (LEAD_S + k * CYCLE_S + s.off - now) * SPEED;
      const w = s.dur * SPEED;
      if (x > 680 || x + w < -40) continue;
      blocks.push({
        key: `${k}-${s.id}`,
        x,
        w,
        id: s.id,
        mark: s.id === "dan" ? undefined : marks[`${k}-${s.id}`],
      });
    }

  return (
    <Box ref={box} sx={{ position: "relative" }}>
      <Box
        sx={{
          border: "1.5px solid var(--lh-border-subtle)",
          borderRadius: 3,
          overflow: "hidden",
          bgcolor: "var(--lh-surface-page)",
        }}
      >
        <Box
          component="svg"
          viewBox={compact ? "100 0 440 540" : "0 0 640 540"}
          role="img"
          aria-label="Trái tim, thanh nhịp và máy đo nhịp tim"
          sx={{
            ...sceneSx,
            "& .hq-atria, & .hq-vents": { transformBox: "fill-box" },
            "& .hq-atria": { transformOrigin: "50% 100%" },
            "& .hq-vents": { transformOrigin: "50% 0%" },
            "& .hq-atria.hq-beat": { animation: `${sqA} 0.35s ease-out` },
            "& .hq-vents.hq-beat": { animation: `${sqV} 0.45s ease-out` },
            "& .hq-jet": { opacity: 0 },
            "& .hq-jet.hq-beat": { animation: `${jet} 0.7s ease-out` },
            "& .hq-cap": {
              font: "500 11.5px var(--font-body), sans-serif",
              fill: "var(--lh-text-secondary)",
              textAnchor: "middle",
            },
            "@media (prefers-reduced-motion: reduce)": {
              ...sceneSx["@media (prefers-reduced-motion: reduce)"],
              "& .hq-beat": { animation: "none" },
            },
          }}
        >
          <image
            className="hq-bg"
            href={BG}
            x={-73.5}
            y={0}
            width={787}
            height={540}
            preserveAspectRatio="none"
          />
          <g transform="translate(320 150)">
            <g key={`a${nhiBeat?.t ?? 0}`} className={`hq-atria${nhiBeat ? " hq-beat" : ""}`}>
              <path
                d="M-112 -70 C-122 -100 -70 -110 -10 -96 L-8 -24 L-104 -24 C-118 -40 -116 -56 -112 -70 Z"
                fill="color-mix(in srgb, var(--lh-feedback-info) 14%, var(--lh-surface-card))"
                stroke="var(--lh-feedback-info)"
                strokeWidth={3}
              />
              <path
                d="M112 -70 C122 -100 70 -110 10 -96 L8 -24 L104 -24 C118 -40 116 -56 112 -70 Z"
                fill="var(--lh-blood-soft)"
                stroke="var(--lh-blood-red)"
                strokeWidth={3}
              />
              <text className="hq-cap" x={-58} y={-52}>
                Tâm nhĩ
              </text>
              <text className="hq-cap" x={-58} y={-38}>
                phải
              </text>
              <text className="hq-cap" x={58} y={-52}>
                Tâm nhĩ
              </text>
              <text className="hq-cap" x={58} y={-38}>
                trái
              </text>
            </g>
            <g key={`v${thatBeat?.t ?? 0}`} className={`hq-vents${thatBeat ? " hq-beat" : ""}`}>
              <path
                d="M-104 -18 L-8 -18 L-8 112 C-50 92 -96 40 -104 -18 Z"
                fill="color-mix(in srgb, var(--lh-feedback-info) 14%, var(--lh-surface-card))"
                stroke="var(--lh-feedback-info)"
                strokeWidth={3}
              />
              <path
                d="M104 -18 L8 -18 L8 112 C50 92 96 40 104 -18 Z"
                fill="var(--lh-blood-soft)"
                stroke="var(--lh-blood-red)"
                strokeWidth={3}
              />
              <text className="hq-cap" x={-52} y={26}>
                Tâm thất
              </text>
              <text className="hq-cap" x={-52} y={40}>
                phải
              </text>
              <text className="hq-cap" x={52} y={26}>
                Tâm thất
              </text>
              <text className="hq-cap" x={52} y={40}>
                trái
              </text>
            </g>
            {/* Pulmonary trunk from the right ventricle, aorta from the left ventricle. */}
            <path
              d="M-26 -14 L-26 -92 C-26 -124 -62 -132 -92 -118"
              fill="none"
              stroke="var(--lh-feedback-info)"
              strokeWidth={16}
              strokeLinecap="round"
            />
            <path
              d="M26 -14 L26 -100 C26 -138 76 -146 106 -124"
              fill="none"
              stroke="var(--lh-blood-red)"
              strokeWidth={18}
              strokeLinecap="round"
            />
            <g key={`jl${thatBeat?.t ?? 0}`} className={`hq-jet${thatBeat ? " hq-beat" : ""}`}>
              <circle cx={-108} cy={-112} r={6} fill="var(--lh-feedback-info)" />
              <circle cx={-120} cy={-104} r={4} fill="var(--lh-feedback-info)" />
            </g>
            <g key={`jr${thatBeat?.t ?? 0}`} className={`hq-jet${thatBeat ? " hq-beat" : ""}`}>
              <circle cx={120} cy={-116} r={6} fill="var(--lh-blood-red)" />
              <circle cx={132} cy={-106} r={4} fill="var(--lh-blood-red)" />
            </g>
            <FlowLabel
              parts={["ĐM phổi", "phổi"]}
              x={-104}
              y={-134}
              anchor="end"
              className="hq-cap"
              fontSize={11.5}
              stroke="var(--lh-text-secondary)"
            />
            <FlowLabel
              parts={["ĐM chủ", "cơ thể"]}
              x={116}
              y={-140}
              className="hq-cap"
              fontSize={11.5}
              stroke="var(--lh-text-secondary)"
            />
          </g>
          {judge && (
            <text
              key={judge.key}
              x={320}
              y={296}
              textAnchor="middle"
              fill={judge.color}
              fontSize={20}
              fontWeight={800}
              aria-hidden="true"
            >
              {judge.text}
            </text>
          )}
          <rect x={-40} y={312} width={720} height={64} fill="var(--lh-track)" />
          {blocks.map((b) => (
            <g key={b.key} opacity={b.mark === "miss" ? 0.35 : 1}>
              <rect x={b.x} y={318} width={b.w - 2} height={52} rx={8} fill={SEG_FILL[b.id]} />
              {b.id === "nhi" ? (
                b.mark === "hit" ? (
                  <g
                    aria-hidden="true"
                    transform={`translate(${b.x + b.w / 2 - 8}, 333)`}
                    style={{ color: "var(--lh-text-primary)" }}
                  >
                    <CheckIcon size={16} />
                  </g>
                ) : (
                  <text
                    x={b.x + b.w / 2 - 1}
                    y={349}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={800}
                    fill="var(--lh-text-primary)"
                  >
                    Nhĩ
                  </text>
                )
              ) : (
                <>
                  {b.mark === "hit" && (
                    <g
                      aria-hidden="true"
                      transform={`translate(${b.x + 8}, 335)`}
                      style={{ color: b.id === "that" ? "#fff" : "var(--lh-text-secondary)" }}
                    >
                      <CheckIcon size={16} />
                    </g>
                  )}
                  <text
                    x={b.x + (b.mark === "hit" ? 28 : 10)}
                    y={349}
                    fontSize={13}
                    fontWeight={700}
                    fill={b.id === "that" ? "#fff" : "var(--lh-text-secondary)"}
                  >
                    {b.id === "that" ? "Thất co" : "Dãn chung"}
                  </text>
                </>
              )}
            </g>
          ))}
          <line
            x1={hitX}
            y1={306}
            x2={hitX}
            y2={382}
            stroke="var(--lh-text-primary)"
            strokeWidth={3}
          />
          <circle
            key={`r${last?.t ?? 0}`}
            cx={hitX}
            cy={344}
            r={22}
            fill="none"
            stroke="var(--lh-text-primary)"
            strokeWidth={3}
          />
          <text className="hq-cap" x={hitX} y={398}>
            vạch nhịp
          </text>
          <rect x={e0} y={414} width={ew} height={110} rx={12} fill="#10251c" />
          <text
            x={e0 + 14}
            y={434}
            fill="#6fcf97"
            fontSize={11}
            fontWeight={700}
            letterSpacing={1.5}
          >
            MÁY ĐO NHỊP TIM
          </text>
          <text
            x={e0 + ew - 14}
            y={434}
            fill="#6fcf97"
            fontSize={11}
            fontWeight={700}
            textAnchor="end"
          >
            {`${Math.floor(hits / 2)} / ${BEATS_TO_WIN} nhịp`}
          </text>
          <polyline
            points={ecgPts}
            fill="none"
            stroke="#6fcf97"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
          mt: 1.25,
          color: "text.secondary",
          fontSize: "0.85rem",
          fontWeight: 600,
        }}
      >
        {SEGS.map((s) => (
          <span key={s.id}>
            <Box
              component="i"
              sx={{
                display: "inline-block",
                width: 18,
                height: 10,
                borderRadius: 0.5,
                mr: 0.75,
                verticalAlign: "middle",
                bgcolor: SEG_FILL[s.id],
              }}
            />
            {`${s.name} ${String(s.sec).replace(".", ",")} giây`}
          </span>
        ))}
        <span>{`(quay chậm ${HEART_SLOWDOWN} lần)`}</span>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, alignItems: "center", mt: 1.5 }}>
        <ModernButton
          onClick={begin}
          disabled={running || finished}
          data-hand={!running && !finished && !paused ? "true" : undefined}
          startIcon={!running && !finished ? <PlayIcon size={18} /> : undefined}
          sx={{ flexBasis: { xs: "100%", sm: "auto" } }}
        >
          {finished ? "Hoàn thành!" : running ? "Đang chạy…" : "Bắt đầu"}
        </ModernButton>
        {(["nhi", "that"] as Lane[]).map((lane) => (
          <ModernButton
            key={lane}
            buttonVariant="secondary"
            disabled={!running || finished}
            onPointerDown={(e) => {
              e.preventDefault();
              press(lane);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                press(lane);
              }
            }}
            sx={{
              flex: { xs: 1, sm: "none" },
              minWidth: { sm: 150 },
              whiteSpace: "nowrap",
              borderColor: SEG_FILL[lane],
              bgcolor: `color-mix(in srgb, ${SEG_FILL[lane]} 25%, transparent)`,
              boxShadow:
                cue === lane && !reduced
                  ? "0 0 0 6px color-mix(in srgb, var(--lh-relic-gold) 60%, transparent)"
                  : "none",
              outline: cue === lane && reduced ? "4px solid var(--lh-relic-gold)" : undefined,
            }}
          >
            {lane === "nhi" ? "Nhĩ co" : "Thất co"}
            <Box
              component="kbd"
              sx={{
                display: { xs: "none", sm: "inline" },
                ml: 1,
                fontSize: 11,
                color: "text.secondary",
              }}
            >
              {lane === "nhi" ? "F" : "J"}
            </Box>
          </ModernButton>
        ))}
      </Box>
      <Typography sx={{ mt: 1, color: "text.secondary", fontSize: "0.85rem" }}>
        Hai tâm thất co cùng lúc: tâm thất phải đẩy máu lên phổi, tâm thất trái đẩy máu đi khắp cơ
        thể.
      </Typography>
      {!paused && <PointerHand container={box} />}
    </Box>
  );
}
