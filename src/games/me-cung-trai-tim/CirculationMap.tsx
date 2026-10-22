"use client";

import { Box } from "@mui/material";
import { keyframes } from "@mui/system";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import { SEGMENTS, STATIONS, segmentCarriesO2 } from "./content";

type Pt = readonly [number, number];
type Region = "heartR" | "lungs" | "heartL" | "body";

interface Layout {
  view: readonly [number, number, number, number];
  /** Station card width; height is fixed. */
  w: number;
  pos: readonly Pt[];
  /** Quadratic control points for segments that bend around a station. */
  ctrl: Partial<Record<number, Pt>>;
  /** Atlas art placement: centre x, centre y, scale. */
  atlas: Record<Region, readonly [number, number, number]>;
}

// Landscape keeps the old map: right heart left, lungs on top, body below. Phones get a portrait
// version with the same sides. Segment 9 (TM chủ → tâm nhĩ phải) bends around tâm thất phải.
// Động mạch, mao mạch and tĩnh mạch phổi belong to both lungs, so they sit in a column down the
// middle of the lungs, climbing in the direction blood flows: in at the bottom, out at the top.
const WIDE: Layout = {
  view: [0, 0, 800, 565],
  w: 150,
  pos: [
    [150, 150],
    [150, 300],
    [400, 262],
    [400, 182],
    [400, 102],
    [650, 150],
    [650, 300],
    [580, 445],
    [400, 445],
    [220, 445],
  ],
  ctrl: { 9: [-120, 330] },
  atlas: {
    lungs: [400, 168, 1],
    heartR: [150, 225, 1],
    heartL: [650, 225, 1],
    body: [400, 482, 1],
  },
};
const TALL: Layout = {
  view: [-20, 0, 440, 720],
  w: 130,
  pos: [
    [80, 270],
    [110, 410],
    [200, 190],
    [200, 122],
    [200, 54],
    [320, 270],
    [320, 410],
    [320, 560],
    [200, 650],
    [80, 560],
  ],
  ctrl: { 4: [330, 60], 9: [-20, 415] },
  atlas: {
    lungs: [200, 118, 0.62],
    heartR: [95, 340, 0.82],
    heartL: [320, 340, 0.82],
    body: [200, 640, 0.6],
  },
};

const CARD_H = 52;
const HERO = { src: "/images/hong-hong-cutout.webp", w: 46, h: 42 };
const TRAVEL_MS = 900;

/** Illustrations from Charlie's atlas (2026-10-22), drawn behind the stations. */
const ATLAS: Record<Region, { src: string; w: number; h: number; label: string; top: boolean }> = {
  heartR: {
    src: "/images/atlas/atlas-tim-phai.webp",
    w: 170,
    h: 300,
    label: "TIM PHẢI",
    top: true,
  },
  lungs: { src: "/images/atlas/atlas-phoi.webp", w: 330, h: 320, label: "PHỔI", top: false },
  heartL: {
    src: "/images/atlas/atlas-tim-trai.webp",
    w: 174,
    h: 300,
    label: "TIM TRÁI",
    top: true,
  },
  body: {
    src: "/images/atlas/atlas-co-the.webp",
    w: 640,
    h: 101,
    label: "CƠ QUAN & MÔ",
    top: false,
  },
};
/** The illustration that lights up while the student looks for segment j. */
const REGION: readonly Region[] = [
  "heartR",
  "lungs",
  "lungs",
  "lungs",
  "heartL",
  "heartL",
  "body",
  "body",
  "body",
  "heartR",
];

function segment(L: Layout, j: number) {
  const a = L.pos[j];
  const b = L.pos[(j + 1) % SEGMENTS];
  const c = L.ctrl[j] ?? ([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as Pt);
  return { a, b, c, d: `M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}` };
}

/** Point and tangent on a quadratic Bézier at t. */
function quad(s: ReturnType<typeof segment>, t: number) {
  const u = 1 - t;
  return {
    x: u * u * s.a[0] + 2 * u * t * s.c[0] + t * t * s.b[0],
    y: u * u * s.a[1] + 2 * u * t * s.c[1] + t * t * s.b[1],
    dx: 2 * u * (s.c[0] - s.a[0]) + 2 * t * (s.b[0] - s.c[0]),
    dy: 2 * u * (s.c[1] - s.a[1]) + 2 * t * (s.b[1] - s.c[1]),
  };
}

const draw = keyframes`from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; }`;
const march = keyframes`to { stroke-dashoffset: -16; }`;
const appear = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const bob = keyframes`50% { transform: translateY(-5px); }`;
const glow = keyframes`50% { stroke-width: 6; }`;
const shake = keyframes`0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); }`;
const spark = keyframes`to { opacity: 0; transform: scale(0.2); }`;

interface CirculationMapProps {
  /** Segments connected so far (0–10); the current station is STATIONS[done % 10]. */
  done: number;
  /** Station that was just tapped wrongly (flashes red); bump `wrongKey` to replay. */
  wrong: number | null;
  wrongKey: number;
  compact: boolean;
  onPick(index: number): void;
}

/**
 * Circulation map with no numbers and no pre-drawn paths: a segment appears only once the student
 * taps the right next station, then dots keep flowing along it in the direction of the blood while
 * Hồng Hồng hops to the new station.
 */
export default function CirculationMap({
  done,
  wrong,
  wrongKey,
  compact,
  onPick,
}: CirculationMapProps) {
  const L = compact ? TALL : WIDE;
  const reduced = useReducedMotion();
  const at = done % SEGMENTS;
  const finished = done >= SEGMENTS;
  const heroRef = useRef<SVGGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGGElement>(null);
  const shown = useRef(done);

  const heroAt = (x: number, y: number) =>
    heroRef.current?.setAttribute("transform", `translate(${x - L.w / 2 + 4} ${y - 24})`);

  // Hop along the newest segment whenever one is added; otherwise sit on the current station.
  useEffect(() => {
    const from = shown.current;
    shown.current = done;
    const [x, y] = L.pos[at];
    if (reduced || done !== from + 1) {
      heroAt(x, y);
      return;
    }
    const seg = segment(L, done - 1);
    const fill = segmentCarriesO2(done - 1) ? "var(--lh-blood-red)" : "var(--lh-feedback-info)";
    const body = bodyRef.current;
    body?.classList.remove("hq-hero-body");
    const t0 = performance.now();
    let last = 0;
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / TRAVEL_MS);
      const ease = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const p = quad(seg, ease);
      const tilt = Math.max(-18, Math.min(18, p.dx / 12));
      const hop = Math.abs(Math.sin(k * Math.PI * 3)) * 10;
      heroAt(p.x, p.y);
      body?.setAttribute("transform", `translate(0 ${-hop}) rotate(${tilt})`);
      const trail = trailRef.current;
      if (trail && now - last > 55 && k < 1) {
        last = now;
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", String(p.x - L.w / 2 + 4));
        c.setAttribute("cy", String(p.y - 12));
        c.setAttribute("r", "5");
        c.setAttribute("fill", fill);
        c.setAttribute("class", "hq-spark");
        trail.appendChild(c);
        setTimeout(() => c.remove(), 650);
      }
      if (k < 1) raf = requestAnimationFrame(step);
      else {
        body?.removeAttribute("transform");
        body?.classList.add("hq-hero-body");
      }
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      body?.removeAttribute("transform");
      body?.classList.add("hq-hero-body");
    };
    // heroAt only reads L, which is a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, L, reduced]);

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick(i);
    }
  };

  const visitedBy = (i: number) => {
    let v = -1;
    for (let j = 0; j < done; j++) if ((j + 1) % SEGMENTS === i) v = j;
    return v;
  };

  return (
    <Box
      component="svg"
      viewBox={L.view.join(" ")}
      role="group"
      aria-label="Bản đồ tuần hoàn chưa nối. Chạm vào trạm kế tiếp của máu."
      sx={{
        display: "block",
        width: "100%",
        height: "auto",
        touchAction: "manipulation",
        WebkitTapHighlightColor: "transparent",
        "& .hq-atlas": { opacity: 0.3, transition: "opacity 0.6s" },
        "& .hq-atlas[data-state='seen']": { opacity: 0.5 },
        "& .hq-atlas[data-state='on']": { opacity: 0.9 },
        "& .hq-atlas-label": {
          fill: "var(--lh-text-secondary)",
          font: "700 12px var(--font-body), sans-serif",
          letterSpacing: "0.12em",
          textAnchor: "middle",
        },
        "& .hq-edge": { fill: "none", strokeWidth: 5, strokeLinecap: "round" },
        "& .hq-edge-new": { strokeDasharray: 1, animation: `${draw} 0.55s ease-out both` },
        "& .hq-flow": {
          fill: "none",
          stroke: "var(--lh-surface-card)",
          strokeWidth: 2.4,
          strokeLinecap: "round",
          strokeDasharray: "2 14",
          pointerEvents: "none",
          animation: `${march} 0.8s linear infinite`,
        },
        "& .hq-flow-new": {
          animation: `${march} 0.8s linear infinite, ${appear} 0.2s 0.55s both`,
        },
        "& .hq-station": { cursor: "pointer", outline: "none" },
        "& .hq-station rect": {
          fill: "var(--lh-surface-card)",
          stroke: "var(--lh-border-subtle)",
          strokeWidth: 2.5,
          transition: "stroke 0.2s, fill 0.2s",
        },
        "& .hq-station:hover rect": { stroke: "var(--lh-relic-gold)" },
        "& .hq-station:focus-visible rect": { stroke: "var(--lh-action-primary)", strokeWidth: 4 },
        "& .hq-station[data-state='co2'] rect": {
          stroke: "var(--lh-feedback-info)",
          fill: "color-mix(in srgb, var(--lh-feedback-info) 12%, var(--lh-surface-card))",
        },
        "& .hq-station[data-state='o2'] rect": {
          stroke: "var(--lh-blood-red)",
          fill: "color-mix(in srgb, var(--lh-blood-red) 12%, var(--lh-surface-card))",
        },
        "& .hq-station[data-state='current'] rect": {
          stroke: "var(--lh-relic-gold)",
          strokeWidth: 4,
          fill: "var(--lh-relic-gold-soft)",
          animation: `${glow} 1.6s ease-in-out infinite`,
        },
        // Shake the inner card: a CSS transform on the station itself would replace its translate.
        "& .hq-station[data-wrong='true'] .hq-card": { animation: `${shake} 0.38s` },
        "& .hq-station[data-wrong='true'] rect": {
          stroke: "var(--lh-feedback-error)",
          fill: "var(--lh-blood-soft)",
        },
        "& .hq-name": {
          fill: "var(--lh-text-primary)",
          fontWeight: 700,
          textAnchor: "middle",
          pointerEvents: "none",
        },
        "& .hq-sub": {
          fill: "var(--lh-text-secondary)",
          fontWeight: 500,
          textAnchor: "middle",
          pointerEvents: "none",
          opacity: 0,
          transition: "opacity 0.4s",
        },
        "& .hq-station[data-visited='true'] .hq-sub": { opacity: 1 },
        "& .hq-hero-body": { animation: `${bob} 1.4s ease-in-out infinite` },
        "& .hq-spark": {
          transformBox: "fill-box",
          transformOrigin: "center",
          animation: `${spark} 0.6s ease-out forwards`,
        },
        "@media (prefers-reduced-motion: reduce)": {
          "& .hq-edge-new, & .hq-flow, & .hq-flow-new, & .hq-hero-body, & .hq-station[data-state='current'] rect, & .hq-station[data-wrong='true'] .hq-card":
            { animation: "none" },
          "& .hq-edge-new": { strokeDasharray: "none" },
        },
      }}
    >
      <g aria-hidden="true">
        {(Object.keys(ATLAS) as Region[]).map((k) => {
          const a = ATLAS[k];
          const [x, y, sc] = L.atlas[k];
          const state =
            !finished && REGION[done] === k
              ? "on"
              : REGION.slice(0, done).includes(k)
                ? "seen"
                : undefined;
          return (
            <g
              key={k}
              className="hq-atlas"
              data-state={state}
              transform={`translate(${x} ${y}) scale(${sc})`}
            >
              <image href={a.src} x={-a.w / 2} y={-a.h / 2} width={a.w} height={a.h} />
              <text className="hq-atlas-label" y={a.top ? -a.h / 2 - 10 : a.h / 2 + 16}>
                {a.label}
              </text>
            </g>
          );
        })}
      </g>
      <g aria-hidden="true">
        {Array.from({ length: Math.min(done, SEGMENTS) }, (_, j) => {
          const s = segment(L, j);
          const color = segmentCarriesO2(j) ? "var(--lh-blood-red)" : "var(--lh-feedback-info)";
          const isNew = j === done - 1;
          const m = quad(s, 0.5);
          const angle = (Math.atan2(m.dy, m.dx) * 180) / Math.PI;
          return (
            <g key={`${j}-${compact}`}>
              <path
                d={s.d}
                pathLength={1}
                className={isNew ? "hq-edge hq-edge-new" : "hq-edge"}
                stroke={color}
              />
              <path d={s.d} className={isNew ? "hq-flow hq-flow-new" : "hq-flow"} />
              <path
                d="M-9 -8 L9 0 L-9 8 Z"
                fill={color}
                transform={`translate(${m.x} ${m.y}) rotate(${angle})`}
              />
            </g>
          );
        })}
      </g>
      {STATIONS.map((st, i) => {
        const [x, y] = L.pos[i];
        const v = visitedBy(i);
        const state =
          i === at && !finished
            ? "current"
            : v >= 0
              ? segmentCarriesO2(v)
                ? "o2"
                : "co2"
              : undefined;
        return (
          <g
            key={wrong === i ? `${st.name}-${wrongKey}` : st.name}
            className="hq-station"
            role="button"
            tabIndex={0}
            aria-label={st.name}
            data-state={state}
            data-visited={v >= 0 || (i === 0 && done > 0)}
            data-wrong={wrong === i}
            transform={`translate(${x} ${y})`}
            onClick={() => onPick(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <g className="hq-card">
              <rect x={-L.w / 2} y={-CARD_H / 2} width={L.w} height={CARD_H} rx={16} />
              <text className="hq-name" style={{ fontSize: compact ? 13.5 : 15 }}>
                {st.name}
              </text>
              <text className="hq-sub" y={17} style={{ fontSize: compact ? 10.5 : 11.5 }}>
                {st.sub}
              </text>
            </g>
          </g>
        );
      })}
      <g ref={trailRef} aria-hidden="true" />
      <g ref={heroRef} aria-hidden="true">
        <g ref={bodyRef} className={reduced ? undefined : "hq-hero-body"}>
          <image href={HERO.src} x={-HERO.w / 2} y={-HERO.h / 2} width={HERO.w} height={HERO.h} />
        </g>
      </g>
    </Box>
  );
}
