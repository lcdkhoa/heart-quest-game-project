"use client";

import { Box, Typography } from "@mui/material";
import { keyframes } from "@mui/system";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import { TISSUES, TISSUE_FLOOR, type Gas, type TissueId } from "./content";
import {
  FLY_MS,
  FlowLabel,
  GasBubble,
  PointerHand,
  RedCell,
  sceneSx,
  useLater,
  type Pt,
  type RescueStageProps,
} from "./rescueParts";

const BG = "/images/rescue/te-bao.webp";
const TICK_MS = 100;
const EXIT_MS = 1200;

interface Layout {
  view: string;
  w: number;
  /** Capillary top edge and height. */
  vy: number;
  vh: number;
  cell: Pt;
  cap: Pt;
  bg: readonly [number, number, number, number];
  pos: Record<TissueId, Pt>;
  co2: Record<TissueId, Pt>;
  carry: readonly Pt[];
  plasma: readonly Pt[];
}

// Wide screens get a landscape scene; phones a portrait one so the bubbles stay big enough to tap.
// Both are lined up with the capillary drawn in the background art.
const WIDE: Layout = {
  view: "0 0 640 420",
  w: 640,
  vy: 160,
  vh: 76,
  cell: [320, 198],
  cap: [12, 258],
  bg: [-99.5, 0, 839, 420],
  pos: { muscle: [120, 78], brain: [520, 78], skin: [320, 340] },
  co2: { muscle: [200, 132], brain: [412, 136], skin: [404, 284] },
  carry: [
    [270, 198],
    [370, 198],
    [320, 150],
  ],
  plasma: [
    [80, 212],
    [190, 180],
    [560, 210],
  ],
};
const TALL: Layout = {
  view: "0 0 400 540",
  w: 400,
  vy: 212,
  vh: 80,
  cell: [200, 252],
  cap: [12, 312],
  bg: [-339.5, 0, 1079, 540],
  pos: { muscle: [110, 92], brain: [296, 92], skin: [200, 440] },
  co2: { muscle: [150, 180], brain: [250, 180], skin: [300, 372] },
  carry: [
    [150, 252],
    [250, 252],
    [200, 204],
  ],
  plasma: [
    [40, 270],
    [120, 232],
    [360, 268],
  ],
};

interface Bubble {
  id: string;
  gas: Gas;
  at: Pt;
  from?: Pt;
  /** O₂: handed to a cell; CO₂: carried away in the blood. */
  used: boolean;
  /** O₂ that reached its cell and was used up. */
  vanished?: boolean;
  shake: number;
}

const wob = keyframes`50% { transform: rotate(-3deg) scale(0.97); }`;
const happy = keyframes`40% { transform: scale(1.12); }`;

const TISSUE_FILL: Record<TissueId, string> = {
  muscle: "#e8a0a0",
  brain: "#c9b6e8",
  skin: "#f2c9a0",
};
const DIM = "#d9d3c7";
const INK = "#8f8676";

function TissueShape({ id }: { id: TissueId }) {
  if (id === "muscle")
    return (
      <>
        <path className="hq-body" d="M-78 0 C-60 -26 60 -26 78 0 C60 26 -60 26 -78 0 Z" />
        {[-48, -32, -16, 16, 32, 48].map((x) => (
          <line
            key={x}
            x1={x}
            y1={-14}
            x2={x}
            y2={14}
            stroke={INK}
            strokeWidth={1.5}
            opacity={0.5}
          />
        ))}
        <ellipse rx={9} ry={6} fill={INK} opacity={0.7} />
      </>
    );
  if (id === "brain") {
    const d = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 - 0.3;
      return `M${Math.cos(a) * 22} ${Math.sin(a) * 22} L${Math.cos(a) * 52} ${Math.sin(a) * 40}`;
    }).join(" ");
    return (
      <>
        <path d={d} stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
        <circle className="hq-body" r={28} />
        <circle r={9} fill={INK} opacity={0.7} />
      </>
    );
  }
  return (
    <>
      <path
        className="hq-body"
        d="M-70 -16 L-46 -30 L-14 -26 L14 -32 L46 -26 L72 -12 L70 14 L44 28 L12 24 L-18 30 L-48 24 L-72 12 Z"
      />
      <path
        d="M-46 -30 L-48 24 M-14 -26 L-18 30 M14 -32 L12 24 M46 -26 L44 28"
        stroke={INK}
        strokeWidth={1.5}
        opacity={0.5}
        fill="none"
      />
    </>
  );
}

const svgPoint = (svg: SVGSVGElement, x: number, y: number): Pt => {
  const m = svg.getScreenCTM();
  if (!m) return [x, y];
  const p = new DOMPoint(x, y).matrixTransform(m.inverse());
  return [p.x, p.y];
};

/**
 * Chặng 2: cells run low on O₂ (the exercising muscle fastest). Hand them O₂ from the red cell,
 * then send the CO₂ each one gives off into the blood.
 */
export default function TissueStage({
  paused,
  compact,
  onWrong,
  onStep,
  onClear,
}: RescueStageProps) {
  const reduced = useReducedMotion();
  const later = useLater();
  const L = compact ? TALL : WIDE;
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [o2, setO2] = useState<Bubble[]>(() =>
    L.carry.map((at, i) => ({ id: `o2-${i}`, gas: "O₂", at, used: false, shake: 0 })),
  );
  const [co2, setCo2] = useState<Bubble[]>([]);
  const [levels, setLevels] = useState<Record<TissueId, number>>(
    () => Object.fromEntries(TISSUES.map((t) => [t.id, t.start])) as Record<TissueId, number>,
  );
  const [fed, setFed] = useState<ReadonlySet<TissueId>>(new Set());
  const [shakeTissue, setShakeTissue] = useState<{ id: TissueId; key: number } | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; at: Pt } | null>(null);
  const [over, setOver] = useState(false);
  const dragStart = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);

  // Hungry cells use up their O₂ while the student plays; fed ones stay full.
  useEffect(() => {
    if (paused || over) return;
    const id = setInterval(() => {
      setLevels((lv) => {
        const next = { ...lv };
        for (const t of TISSUES)
          if (!fed.has(t.id))
            next[t.id] = Math.max(TISSUE_FLOOR, lv[t.id] - (t.rate * TICK_MS) / 1000);
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, [paused, over, fed]);

  const all = [...o2, ...co2];
  const selected = all.find((b) => b.id === sel) ?? null;
  const freeO2 = o2.find((b) => !b.used);
  const looseCo2 = co2.find((b) => !b.used);
  const collected = co2.filter((b) => b.used).length;
  const step = over ? 3 : selected?.gas === "O₂" ? 1 : selected || looseCo2 ? 2 : 0;
  const handId = over || selected ? null : step === 0 ? freeO2?.id : looseCo2?.id;
  useEffect(() => onStep(step), [step, onStep]);

  const drop = (target: string) => {
    const b = selected;
    if (!b || b.used || over || paused) return;
    if (target === "blood") {
      setSel(null);
      if (b.gas === "O₂") return; // already in the blood
      const at = L.plasma[collected];
      const next = co2.map((c) => (c.id === b.id ? { ...c, used: true, at } : c));
      setCo2(next);
      if (
        next.length === TISSUES.length &&
        next.every((c) => c.used) &&
        fed.size === TISSUES.length
      ) {
        setOver(true);
        onClear();
      }
      return;
    }
    const t = TISSUES.find((x) => `tissue:${x.id}` === target);
    if (!t) return;
    if (b.gas === "CO₂" || fed.has(t.id)) {
      setSel(null);
      setShakeTissue((s) => ({ id: t.id, key: (s?.key ?? 0) + 1 }));
      onWrong();
      return;
    }
    setSel(null);
    setO2((list) => list.map((x) => (x.id === b.id ? { ...x, used: true, at: L.pos[t.id] } : x)));
    later(() => {
      setO2((list) => list.map((x) => (x.id === b.id ? { ...x, vanished: true } : x)));
      setFed((f) => new Set(f).add(t.id));
      setLevels((lv) => ({ ...lv, [t.id]: 1 }));
      // The cell uses the O₂ and gives off CO₂, which has to go into the blood.
      setCo2((list) => [
        ...list,
        {
          id: `co2-${t.id}`,
          gas: "CO₂",
          at: L.co2[t.id],
          from: L.pos[t.id],
          used: false,
          shake: 0,
        },
      ]);
    }, FLY_MS);
  };

  const pick = (id: string) => {
    if (over || paused) return;
    setSel((s) => (s === id ? null : id));
  };

  const onPointerDown = (b: Bubble) => (e: PointerEvent<SVGGElement>) => {
    if (b.used || over || paused) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragStart.current = { id: b.id, x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = dragStart.current;
    if (!d || !svg.current) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
    d.moved = true;
    setSel(d.id);
    setDrag({ id: d.id, at: svgPoint(svg.current, e.clientX, e.clientY) });
  };
  const onPointerUp = (e: PointerEvent) => {
    const d = dragStart.current;
    dragStart.current = null;
    if (!d?.moved) return;
    setDrag(null);
    // A drag ends with a drop on whatever target sits under the finger.
    const hit = document
      .elementsFromPoint?.(e.clientX, e.clientY)
      .map((n) => n.closest("[data-target]"))
      .find(Boolean);
    if (hit) drop(hit.getAttribute("data-target") ?? "");
    else setSel(null);
  };
  // A completed drag fires a click on the bubble too; swallow it so the drop is not undone.
  const swallowClick = useRef(false);

  const onTissueKey = (e: KeyboardEvent, id: TissueId) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      drop(`tissue:${id}`);
    }
  };

  const o2Left = o2.filter((b) => !b.used).length;
  const cellX = over ? L.cell[0] + 460 : L.cell[0];
  const picking = selected !== null;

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
          ref={svg}
          viewBox={L.view}
          role="group"
          aria-label="Mao mạch và các tế bào"
          onPointerMove={onPointerMove}
          onPointerUp={(e: PointerEvent) => {
            swallowClick.current = !!dragStart.current?.moved;
            onPointerUp(e);
          }}
          onClickCapture={(e) => {
            if (swallowClick.current) {
              swallowClick.current = false;
              e.stopPropagation();
            }
          }}
          sx={{
            ...sceneSx,
            "& .hq-tissue": { cursor: "pointer", outline: "none" },
            "& .hq-tissue .hq-body": { stroke: INK, strokeWidth: 2.5, transition: "fill 0.5s" },
            "& .hq-tissue:focus-visible .hq-body": {
              stroke: "var(--lh-relic-gold)",
              strokeWidth: 4,
            },
            "& .hq-tissue[data-hungry='true'] .hq-wob": {
              animation: `${wob} 0.8s ease-in-out infinite`,
            },
            "& .hq-tissue[data-fed='true'] .hq-wob": { animation: `${happy} 0.6s ease-out` },
            "& .hq-wob": { transformBox: "fill-box", transformOrigin: "center" },
            "& .hq-blood": { cursor: "pointer" },
            ...(picking && {
              "& .hq-tissue .hq-body, & .hq-blood rect": {
                stroke: "var(--lh-relic-gold)",
                strokeWidth: 4,
                strokeDasharray: "10 6",
              },
            }),
            "@media (prefers-reduced-motion: reduce)": {
              ...sceneSx["@media (prefers-reduced-motion: reduce)"],
              "& .hq-wob": { animation: "none !important" },
            },
          }}
        >
          <image
            className="hq-bg"
            href={BG}
            x={L.bg[0]}
            y={L.bg[1]}
            width={L.bg[2]}
            height={L.bg[3]}
            preserveAspectRatio="none"
          />
          <g
            className="hq-blood"
            data-target="blood"
            role="button"
            tabIndex={0}
            aria-label="Mạch máu"
            onClick={() => drop("blood")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                drop("blood");
              }
            }}
          >
            <rect x={0} y={L.vy} width={L.w} height={L.vh} fill="transparent" />
            <path className="hq-flow" d={`M0 ${L.vy + 14} H${L.w}`} />
            <path className="hq-flow" d={`M0 ${L.vy + L.vh - 14} H${L.w}`} />
          </g>
          <FlowLabel
            parts={["MAO MẠCH Ở CƠ QUAN"]}
            trailingArrow
            x={L.cap[0]}
            y={L.cap[1]}
            className="hq-tag"
            fontSize={12}
          />
          {TISSUES.map((t) => {
            const lv = levels[t.id];
            const isFed = fed.has(t.id);
            const fill = isFed
              ? TISSUE_FILL[t.id]
              : `color-mix(in srgb, ${TISSUE_FILL[t.id]} ${Math.round(lv * 60)}%, ${DIM})`;
            const bar =
              lv < 0.3
                ? "var(--lh-feedback-error)"
                : lv < 0.6
                  ? "var(--lh-feedback-warning)"
                  : "var(--lh-feedback-success)";
            const [x, y] = L.pos[t.id];
            return (
              <g
                key={t.id}
                className="hq-tissue"
                data-target={`tissue:${t.id}`}
                data-hungry={!isFed && lv < 0.3}
                data-fed={isFed}
                role="button"
                tabIndex={0}
                aria-label={`${t.name}, O₂ ${Math.round(lv * 100)}%`}
                transform={`translate(${x} ${y})`}
                onClick={() => drop(`tissue:${t.id}`)}
                onKeyDown={(e) => onTissueKey(e, t.id)}
              >
                <g
                  key={shakeTissue?.id === t.id ? shakeTissue.key : 0}
                  className={shakeTissue?.id === t.id ? "hq-shake" : undefined}
                >
                  <g className="hq-wob" fill={fill}>
                    <TissueShape id={t.id} />
                  </g>
                </g>
                <text
                  className="hq-tag"
                  y={-60}
                  textAnchor="middle"
                  style={{ fontSize: 14, letterSpacing: 0 }}
                >
                  {t.name}
                </text>
                {t.sub && (
                  <text
                    y={-45}
                    textAnchor="middle"
                    fill="var(--lh-text-secondary)"
                    fontSize={11.5}
                    fontWeight={600}
                  >
                    {t.sub}
                  </text>
                )}
                <text
                  x={-52}
                  y={59}
                  textAnchor="end"
                  fontSize={12}
                  fontWeight={700}
                  fill="var(--lh-text-secondary)"
                >
                  O₂
                </text>
                <rect x={-44} y={50} width={88} height={10} rx={5} fill="var(--lh-track)" />
                <rect x={-44} y={50} width={88 * lv} height={10} rx={5} fill={bar} />
              </g>
            );
          })}
          <g data-target="blood" className="hq-blood" onClick={() => drop("blood")}>
            <RedCell
              at={[cellX, L.cell[1]]}
              r={34}
              o2={o2Left / 3}
              reduced={reduced}
              ms={EXIT_MS}
            />
          </g>
          {all.map((b) => {
            if (b.vanished) return null;
            const fly: Pt =
              drag?.id === b.id
                ? drag.at
                : b.used && b.gas === "CO₂" && over
                  ? [b.at[0] + 460, b.at[1]]
                  : b.at;
            return (
              <GasBubble
                key={b.id}
                gas={b.gas}
                at={fly}
                from={b.from}
                label={b.gas === "O₂" ? "O₂ trong hồng cầu" : "CO₂ tế bào thải ra"}
                reduced={reduced || drag?.id === b.id}
                ms={over ? EXIT_MS : FLY_MS}
                selected={sel === b.id}
                faded={b.used}
                shakeKey={b.shake}
                hand={handId === b.id}
                onActivate={() => {
                  if (!b.used) pick(b.id);
                }}
                onPointerDown={onPointerDown(b)}
              />
            );
          })}
        </Box>
      </Box>
      <Typography sx={{ mt: 1.25, fontWeight: 700, color: "text.secondary" }}>
        {over
          ? "Hoàn thành!"
          : `Tế bào đủ O₂: ${fed.size}/${TISSUES.length} · CO₂ đã vào máu: ${collected}/${TISSUES.length}`}
      </Typography>
      {!paused && <PointerHand container={box} />}
    </Box>
  );
}
