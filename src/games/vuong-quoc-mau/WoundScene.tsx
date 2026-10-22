"use client";

import { Box } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import { seeded } from "@/games/engine/rng";
import { vesselPalette as P } from "@/styles/vesselPalette";

export type BleedingLevel = "strong" | "medium" | "light" | "stopped";

export interface WoundSceneProps {
  /** Platelet clusters placed so far (0…goal). */
  plugs: number;
  goal: number;
  /** Fibrin mesh over the plug (after the clotting order is solved). */
  fibrin: boolean;
  /** An item is picked or being dragged: invite the drop. */
  armed?: boolean;
  /** A dragged item is over the wound. */
  over?: boolean;
  /** Bump to flash the "wrong component" ring once. */
  rejectSignal?: number;
}

const W = 640;
const H = 400;
const TEAR_X = 320;
const WALL_TOP = 98;
const LUMEN_TOP = 150;
const LUMEN_BOTTOM = 300;

export function bleedingLevel(plugs: number, goal: number): BleedingLevel {
  if (plugs >= goal) return "stopped";
  const left = 1 - plugs / goal;
  return left > 0.75 ? "strong" : left > 0.5 ? "medium" : "light";
}

// ── Static geometry, precomputed with a fixed seed so SSR and client match ──

const rand = seeded(7);

/** Activated platelet: irregular body with pseudopods (spiky), per the reference art. */
function activePlateletPoints(r: number): string {
  const pts: string[] = [];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand() * 0.2;
    const spike = i % 3 === 0 || rand() > 0.8;
    const rr = spike ? r * (1.5 + rand() * 0.35) : r * (0.88 + rand() * 0.16);
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return pts.join(" ");
}

// 4 clusters fill the tear from the lumen side up to the outer surface.
const CLUSTERS = [
  [
    [296, 150],
    [306, 140],
    [292, 160],
    [310, 156],
  ],
  [
    [344, 150],
    [334, 140],
    [348, 160],
    [330, 156],
  ],
  [
    [320, 132],
    [306, 122],
    [334, 122],
    [320, 146],
  ],
  [
    [320, 108],
    [302, 104],
    [338, 104],
    [312, 94],
    [330, 94],
  ],
].map((pts) =>
  pts.map(([x, y]) => {
    const r = 7.5 + rand() * 2;
    return { x, y, r, points: activePlateletPoints(r) };
  }),
);

const FIBRIN = Array.from({ length: 9 }, (_, i) => {
  const y1 = 92 + i * 8;
  const y2 = 166 - i * 7;
  return `M${(284 + rand() * 6).toFixed(1)} ${y1} C${(300 + rand() * 20).toFixed(1)} ${(y1 + 30 * rand()).toFixed(1)} ${(320 + rand() * 20).toFixed(1)} ${(y2 - 30 * rand()).toFixed(1)} ${(352 - rand() * 6).toFixed(1)} ${y2}`;
});

interface Mover {
  kind: "rbc" | "platelet" | "wbc";
  x: number;
  y: number;
  v: number;
  rot: number;
  s: number;
}

const randomLaneY = (r: () => number) => LUMEN_TOP + 18 + r() * 118;

const MOVERS: Mover[] = [
  ...Array.from({ length: 13 }, () => ({
    kind: "rbc" as const,
    x: rand() * 680 - 20,
    y: randomLaneY(rand),
    v: 0.55 + rand() * 0.5,
    rot: rand() * 50 - 25,
    s: 0.9 + rand() * 0.35,
  })),
  ...Array.from({ length: 3 }, () => ({
    kind: "platelet" as const,
    x: rand() * W,
    y: 175 + rand() * 110,
    v: 0.7 + rand() * 0.3,
    rot: rand() * 360,
    s: 1,
  })),
  { kind: "wbc", x: 120, y: 250, v: 0.35, rot: 0, s: 1 },
];

const ENDO_TOP = Array.from({ length: 12 }, (_, i) => 18 + i * 54).filter(
  (x) => x < 262 || x > 372,
);
const ENDO_BOTTOM = Array.from({ length: 12 }, (_, i) => 18 + i * 54);

const DROP_PATH = (r: number) =>
  `M0 ${-r * 1.7} C${r * 0.7} ${-r * 0.6} ${r} 0 ${r} ${r * 0.3} A${r} ${r} 0 0 1 ${-r} ${r * 0.3} C${-r} 0 ${-r * 0.7} ${-r * 0.6} 0 ${-r * 1.7} Z`;

const moverTransform = (m: Mover) =>
  `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.rot.toFixed(1)}) scale(${m.s})`;

function RedCell() {
  return (
    <g>
      <ellipse rx="13" ry="9" fill="var(--lh-blood-red)" />
      <ellipse rx="6.5" ry="4.2" fill="var(--lh-rbc-core)" />
    </g>
  );
}

function RestingPlatelet() {
  return (
    <g>
      <polygon
        points="-6,-2 -1,-6 2,-1 -4,2"
        fill="var(--lh-platelet)"
        stroke="var(--lh-platelet-stroke)"
        strokeWidth="1"
      />
      <polygon
        points="1,3 6,1 7,5 2,7"
        fill="var(--lh-platelet)"
        stroke="var(--lh-platelet-stroke)"
        strokeWidth="1"
      />
    </g>
  );
}

function WhiteCell() {
  return (
    <g>
      <circle r="17" fill="var(--lh-surface-card)" stroke="var(--lh-wbc-stroke)" strokeWidth="2" />
      <circle cx="-5" cy="-3" r="4.5" fill="var(--lh-wbc-nucleus)" />
      <circle cx="5" cy="-4" r="4" fill="var(--lh-wbc-nucleus)" />
      <circle cx="1" cy="5" r="4.5" fill="var(--lh-wbc-nucleus)" />
    </g>
  );
}

/**
 * Longitudinal cut of a blood vessel whose upper wall is torn. Blood and red
 * cells escape through the tear; each platelet cluster placed slows the bleed
 * and at `goal` the platelet plug seals it. Motion runs on requestAnimationFrame
 * and is skipped entirely when the user prefers reduced motion.
 */
export default function WoundScene({
  plugs,
  goal,
  fibrin,
  armed = false,
  over = false,
  rejectSignal = 0,
}: WoundSceneProps) {
  const reduced = useReducedMotion();
  const level = Math.max(0, 1 - plugs / goal);
  const bleeding = bleedingLevel(plugs, goal);

  const levelRef = useRef(level);
  const moverRefs = useRef<(SVGGElement | null)[]>([]);
  const dropsRef = useRef<SVGGElement | null>(null);
  const poolRef = useRef<SVGEllipseElement | null>(null);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  const [rejecting, setRejecting] = useState(false);
  const [lastSignal, setLastSignal] = useState(rejectSignal);
  if (lastSignal !== rejectSignal) {
    setLastSignal(rejectSignal);
    setRejecting(true);
  }
  useEffect(() => {
    if (!rejecting) return;
    const id = setTimeout(() => setRejecting(false), 450);
    return () => clearTimeout(id);
  }, [rejecting]);

  // Static pool size used when motion is off (grows with blood already lost).
  const staticPool = plugs === 0 ? 0.25 : Math.min(1, 0.35 + plugs * 0.15);

  useEffect(() => {
    if (reduced || typeof requestAnimationFrame !== "function") return;
    const dropsG = dropsRef.current;
    const pool = poolRef.current;
    const nodes = moverRefs.current;
    if (!dropsG || !pool) return;

    const r = seeded(99);
    const ms = MOVERS.map((m) => ({ ...m, esc: false }));
    const drops: { n: SVGPathElement; x: number; y: number; vx: number; vy: number }[] = [];
    let poolSize = 0.25;
    let spawnAcc = 0;
    let last = 0;
    let raf = 0;

    const spawn = (L: number) => {
      const rr = 3 + r() * 3.5;
      const n = document.createElementNS("http://www.w3.org/2000/svg", "path");
      n.setAttribute("d", DROP_PATH(rr));
      n.setAttribute("fill", r() > 0.5 ? P.bleed : P.bleedDeep);
      dropsG.appendChild(n);
      drops.push({
        n,
        x: TEAR_X + (r() - 0.5) * 26,
        y: 112,
        vx: (r() - 0.5) * 2.4,
        vy: -(1.8 + r() * 1.6) * (0.6 + L * 0.6),
      });
    };

    const frame = (t: number) => {
      const k = (last ? Math.min(50, t - last) : 16.7) / 16.7;
      last = t;
      const L = levelRef.current;

      ms.forEach((m, i) => {
        const node = nodes[i];
        if (m.esc) {
          // escaping red cell: pulled up through the tear, fades outside
          m.x += (TEAR_X - m.x) * 0.06 * k;
          m.y -= 1.6 * k;
          m.rot += 2 * k;
          node?.setAttribute("opacity", Math.max(0, Math.min(1, (m.y - 40) / 60)).toFixed(2));
          if (m.y < 40) {
            m.esc = false;
            m.x = -20;
            m.y = randomLaneY(r);
            node?.setAttribute("opacity", "1");
          }
        } else {
          m.x += m.v * k * 1.4;
          if (m.kind === "platelet") m.rot += 0.4 * k;
          if (m.kind === "rbc" && L > 0 && m.y < 200 && m.x > 300 && m.x < 306 && r() < 0.45 * L) {
            m.esc = true;
          }
          if (m.x > W + 20) {
            m.x = -30;
            if (m.kind === "rbc") m.y = randomLaneY(r);
          }
        }
        node?.setAttribute("transform", moverTransform(m));
      });

      if (L > 0) {
        spawnAcc += k * (0.06 + 0.3 * L);
        while (spawnAcc >= 1) {
          spawnAcc -= 1;
          spawn(L);
        }
      }
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 0.085 * k;
        d.x += d.vx * k;
        d.y += d.vy * k;
        if (d.vy > 0 && d.y >= WALL_TOP + 2) {
          poolSize = Math.min(1, poolSize + 0.006);
          d.n.remove();
          drops.splice(i, 1);
          continue;
        }
        const deg = Math.atan2(d.vy, d.vx) * (180 / Math.PI) - 90;
        d.n.setAttribute(
          "transform",
          `translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${deg.toFixed(0)})`,
        );
      }
      pool.setAttribute("rx", (16 + poolSize * 70).toFixed(1));
      pool.setAttribute("ry", (3 + poolSize * 9).toFixed(1));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      dropsG.replaceChildren();
      ms.forEach((m, i) => {
        nodes[i]?.setAttribute("opacity", "1");
        nodes[i]?.setAttribute("transform", moverTransform(MOVERS[i]));
      });
    };
  }, [reduced]);

  const ring = rejecting
    ? P.rejectRing
    : over
      ? "var(--lh-action-primary)"
      : armed
        ? "var(--lh-action-primary)"
        : "transparent";

  return (
    <Box
      data-bleeding={bleeding}
      data-fibrin={fibrin || undefined}
      sx={{
        position: "relative",
        width: "100%",
        aspectRatio: `${W} / ${H}`,
        maxWidth: "100%",
        borderRadius: 3,
        overflow: "hidden",
        bgcolor: P.tissue,
        "& svg": { display: "block", width: "100%", height: "100%" },
        "@media (max-width: 599.95px)": { "& .callout": { display: "none" } },
        "@keyframes ws-pop": {
          from: { transform: "translateY(18px) scale(.6)", opacity: 0 },
          to: { transform: "none", opacity: 1 },
        },
        "@keyframes ws-fade": { from: { opacity: 0 }, to: { opacity: 1 } },
        "@keyframes ws-breathe": { "50%": { transform: "scale(1.05)" } },
        "& .ws-pop, & .ws-breathe": { transformBox: "fill-box", transformOrigin: "center" },
        "& .ws-pop": { animation: "ws-pop 380ms cubic-bezier(.2,.9,.3,1.3)" },
        "& .ws-fade": { animation: "ws-fade 700ms ease-out" },
        "& .ws-breathe": { animation: "ws-breathe 1.4s ease-in-out infinite" },
      }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="ws-lumen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.plasmaDeep} />
            <stop offset=".5" stopColor={P.plasma} />
            <stop offset="1" stopColor={P.plasmaDeep} />
          </linearGradient>
          <linearGradient id="ws-tear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.tearTop} />
            <stop offset="1" stopColor={P.tearBottom} />
          </linearGradient>
        </defs>

        <rect width={W} height={H} fill={P.tissue} />
        <g opacity=".35" stroke={P.tissueFibre} strokeWidth="2" fill="none">
          <path d="M0 40 C120 20 220 60 330 38 S540 18 640 44" />
          <path d="M0 380 C140 362 260 392 380 372 S560 360 640 384" />
        </g>

        {/* blood already lost, collecting outside the tear */}
        <ellipse
          ref={poolRef}
          cx={TEAR_X}
          cy={WALL_TOP - 1}
          rx={16 + staticPool * 70}
          ry={3 + staticPool * 9}
          fill={P.pool}
        />

        {/* lumen with flowing cells */}
        <rect
          x="0"
          y={LUMEN_TOP}
          width={W}
          height={LUMEN_BOTTOM - LUMEN_TOP}
          fill="url(#ws-lumen)"
        />
        <g>
          {MOVERS.map((m, i) => (
            <g
              key={i}
              ref={(el) => {
                moverRefs.current[i] = el;
              }}
              transform={moverTransform(m)}
            >
              {m.kind === "rbc" ? (
                <RedCell />
              ) : m.kind === "platelet" ? (
                <RestingPlatelet />
              ) : (
                <WhiteCell />
              )}
            </g>
          ))}
        </g>

        {/* bottom wall */}
        <rect x="0" y={LUMEN_BOTTOM} width={W} height="52" fill={P.wall} />
        <g stroke={P.wallDark} strokeWidth="2" strokeDasharray="18 10" opacity=".55">
          <line x1="0" y1="322" x2={W} y2="322" />
          <line x1="8" y1="336" x2={W} y2="336" />
        </g>
        {ENDO_BOTTOM.map((x) => (
          <g key={x}>
            <ellipse
              cx={x}
              cy="305"
              rx="26"
              ry="6"
              fill={P.endothelium}
              stroke={P.wallDark}
              strokeOpacity=".4"
            />
            <ellipse cx={x + 3} cy="305" rx="7" ry="3" fill="var(--lh-wbc-nucleus)" />
          </g>
        ))}

        {/* open tear, then the torn upper wall on both sides */}
        <path
          data-part="tear"
          fill="url(#ws-tear)"
          opacity={0.35 + 0.65 * level}
          d="M284 99 L292 110 L281 122 L294 134 L287 151 L353 151 L346 138 L359 125 L349 112 L356 99 Q320 90 284 99 Z"
        />
        <path fill={P.wall} d="M-10 98 L284 98 L292 110 L281 122 L294 134 L287 150 L-10 150 Z" />
        <path fill={P.wall} d="M356 98 L650 98 L650 150 L353 150 L346 138 L359 125 L349 112 Z" />
        <g stroke={P.wallDark} strokeWidth="2" strokeDasharray="18 10" opacity=".55">
          <line x1="0" y1="112" x2="276" y2="112" />
          <line x1="6" y1="126" x2="274" y2="126" />
          <line x1="364" y1="112" x2={W} y2="112" />
          <line x1="368" y1="126" x2={W} y2="126" />
        </g>
        {ENDO_TOP.map((x) => (
          <g key={x}>
            <ellipse
              cx={x}
              cy="145"
              rx="26"
              ry="6"
              fill={P.endothelium}
              stroke={P.wallDark}
              strokeOpacity=".4"
            />
            <ellipse cx={x + 3} cy="145" rx="7" ry="3" fill="var(--lh-wbc-nucleus)" />
          </g>
        ))}
        {/* collagen exposed at the tear edges: where platelets adhere */}
        <g stroke={P.collagen} strokeWidth="2.4" fill="none" strokeLinecap="round">
          <path d="M288 104 q6 4 2 9 q-4 5 3 9" />
          <path d="M285 126 q7 3 3 8 q-3 5 4 10" />
          <path d="M352 104 q-6 4 -2 9 q4 5 -3 9" />
          <path d="M355 127 q-7 3 -3 8 q3 5 -4 9" />
        </g>

        {/* platelet plug */}
        <g>
          {CLUSTERS.slice(0, Math.min(plugs, goal)).map((cluster, ci) => (
            <g key={ci} data-part="plug" className={reduced ? undefined : "ws-pop"}>
              {cluster.map((p, pi) => (
                <g key={pi} transform={`translate(${p.x} ${p.y})`}>
                  <polygon
                    points={p.points}
                    fill="var(--lh-platelet)"
                    stroke="var(--lh-platelet-stroke)"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={-p.r * 0.25}
                    cy={-p.r * 0.2}
                    r={p.r * 0.18}
                    fill="var(--lh-platelet-stroke)"
                    opacity=".55"
                  />
                  <circle
                    cx={p.r * 0.3}
                    cy={p.r * 0.15}
                    r={p.r * 0.14}
                    fill="var(--lh-platelet-stroke)"
                    opacity=".45"
                  />
                </g>
              ))}
            </g>
          ))}
        </g>

        {fibrin ? (
          <g data-part="fibrin" className={reduced ? undefined : "ws-fade"}>
            <g transform="translate(318 132) rotate(-18)">
              <RedCell />
            </g>
            <g transform="translate(304 112) rotate(24)">
              <RedCell />
            </g>
            {FIBRIN.map((d, i) => (
              <path
                key={i}
                d={d}
                stroke={P.fibrin}
                strokeWidth="1.8"
                fill="none"
                strokeLinecap="round"
                opacity=".9"
              />
            ))}
          </g>
        ) : null}

        {/* bleeding: animated drops are injected here; a fixed jet when motion is off */}
        <g ref={dropsRef} />
        {reduced
          ? Array.from({ length: Math.round(level * 8) }, (_, i) => (
              <path
                key={i}
                d={DROP_PATH(5)}
                fill={P.bleed}
                transform={`translate(${312 + (i % 4) * 6 - 8 + (i > 3 ? 10 : 0)} ${92 - i * 7})`}
              />
            ))
          : null}

        {/* ring inviting the drop */}
        <ellipse
          cx={TEAR_X}
          cy="124"
          rx="70"
          ry="62"
          fill={over ? "rgba(255,255,255,.22)" : "none"}
          stroke={ring}
          strokeWidth="3"
          strokeDasharray={over || rejecting ? undefined : "8 6"}
          className={armed && !over && !rejecting && !reduced ? "ws-breathe" : undefined}
        />

        <g
          className="callout"
          fontFamily="var(--font-body), sans-serif"
          fontSize="13"
          fontWeight="600"
        >
          <g stroke="var(--lh-text-primary)" strokeWidth="1.4" fill="none" opacity=".7">
            <path d="M352 92 L420 48" />
            <path d="M150 146 L118 196" />
          </g>
          <rect x="420" y="30" width="170" height="30" rx="15" fill="var(--lh-blood-red)" />
          <text x="505" y="50" textAnchor="middle" fill="#FFFFFF">
            Vết rách thành mạch
          </text>
          <rect x="48" y="196" width="140" height="28" rx="14" fill="#FFFFFF" opacity=".92" />
          <text x="118" y="215" textAnchor="middle" fill="var(--lh-text-primary)">
            Lớp nội mô
          </text>
        </g>
      </svg>
    </Box>
  );
}
