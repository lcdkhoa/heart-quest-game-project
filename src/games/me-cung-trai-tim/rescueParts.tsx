"use client";

import { ArrowIcon } from "@/components/icons";
import { Box } from "@mui/material";
import { keyframes } from "@mui/system";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import type { Gas } from "./content";

export type Pt = readonly [number, number];

/** Props every rescue stage receives from RescueLevel. */
export interface RescueStageProps {
  /** True while the "Cách chơi" dialog is open: timers that drain or scroll must wait. */
  paused: boolean;
  compact: boolean;
  onWrong(): void;
  /** Index of the step ("Cách chơi") the student is on; 3 once the stage is finished. */
  onStep(step: number): void;
  onClear(): void;
}

export const FLY_MS = 650;

const float = keyframes`50% { transform: translateY(-4px); }`;
const shake = keyframes`25% { transform: translateX(-6px); } 75% { transform: translateX(6px); }`;
const march = keyframes`to { stroke-dashoffset: -16; }`;
const poke = keyframes`50% { transform: translateY(-10px); }`;

/** Shared look of the SVG pieces; spread into a scene's `sx`. */
export const sceneSx = {
  display: "block",
  width: "100%",
  height: "auto",
  touchAction: "manipulation",
  userSelect: "none",
  WebkitTapHighlightColor: "transparent",
  "& .hq-bg": { pointerEvents: "none" },
  "& .hq-gas": { cursor: "pointer", outline: "none", touchAction: "none" },
  "& .hq-gas circle": { strokeWidth: 2.5 },
  "& .hq-gas[data-gas='O₂'] circle": {
    fill: "var(--lh-blood-soft)",
    stroke: "var(--lh-blood-red)",
  },
  "& .hq-gas[data-gas='CO₂'] circle": {
    fill: "color-mix(in srgb, var(--lh-feedback-info) 14%, var(--lh-surface-card))",
    stroke: "var(--lh-feedback-info)",
  },
  "& .hq-gas text": {
    font: "800 14px var(--font-body), sans-serif",
    textAnchor: "middle",
    pointerEvents: "none",
  },
  "& .hq-gas[data-gas='O₂'] text": { fill: "var(--lh-blood-red)" },
  "& .hq-gas[data-gas='CO₂'] text": { fill: "var(--lh-feedback-info)" },
  "& .hq-gas[aria-pressed='true'] circle, & .hq-gas:focus-visible circle": {
    stroke: "var(--lh-relic-gold)",
    strokeWidth: 4,
  },
  "& .hq-float": { animation: `${float} 2.4s ease-in-out infinite` },
  "& .hq-shake": { animation: `${shake} 0.4s` },
  "& .hq-flow": {
    fill: "none",
    stroke: "var(--lh-surface-card)",
    strokeWidth: 2,
    strokeDasharray: "4 12",
    opacity: 0.7,
    animation: `${march} 1s linear infinite`,
  },
  "& .hq-tag": {
    font: "700 12px var(--font-body), sans-serif",
    letterSpacing: "0.1em",
    fill: "var(--lh-text-primary)",
    paintOrder: "stroke",
    stroke: "var(--lh-surface-card)",
    strokeWidth: 4,
    strokeLinejoin: "round",
  },
  "@media (prefers-reduced-motion: reduce)": {
    "& .hq-float, & .hq-shake, & .hq-flow": { animation: "none" },
  },
} as const;

/** Moves an SVG group with a CSS transform so React state alone drives the animation. */
export const moveStyle = (p: Pt, ms: number, reduced: boolean) => ({
  transform: `translate(${p[0]}px, ${p[1]}px)`,
  transition: reduced ? "none" : `transform ${ms}ms ease-in-out, opacity ${ms}ms`,
});

/**
 * Renders at `from` first and switches to the real position on the next frame, so a newly
 * mounted piece glides in instead of popping up.
 */
export function useArrive(from: Pt | undefined): boolean {
  const [arrived, setArrived] = useState(!from);
  useEffect(() => {
    if (arrived) return;
    const id = requestAnimationFrame(() => setArrived(true));
    return () => cancelAnimationFrame(id);
  }, [arrived]);
  return arrived;
}

/** setTimeout that is cleared when the stage unmounts. */
export function useLater() {
  const ids = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(setTimeout(fn, ms));
  }, []);
}

interface GasBubbleProps {
  gas: Gas;
  at: Pt;
  from?: Pt;
  label: string;
  reduced: boolean;
  ms?: number;
  selected?: boolean;
  faded?: boolean;
  /** Bump to replay the shake. */
  shakeKey?: number;
  hand?: boolean;
  onActivate?(): void;
  onPointerDown?(e: PointerEvent<SVGGElement>): void;
}

export function GasBubble({
  gas,
  at,
  from,
  label,
  reduced,
  ms = FLY_MS,
  selected,
  faded,
  shakeKey = 0,
  hand,
  onActivate,
  onPointerDown,
}: GasBubbleProps) {
  const arrived = useArrive(from);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onActivate?.();
    }
  };
  return (
    <g
      className="hq-gas"
      data-gas={gas}
      data-hand={hand || undefined}
      role={faded ? undefined : "button"}
      tabIndex={faded ? -1 : 0}
      aria-label={faded ? undefined : label}
      aria-pressed={selected}
      aria-hidden={faded || undefined}
      style={{
        ...moveStyle(arrived ? at : (from ?? at), ms, reduced),
        opacity: faded ? 0.45 : 1,
        pointerEvents: faded ? "none" : undefined,
      }}
      onClick={onActivate}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
    >
      <g key={shakeKey} className={shakeKey ? "hq-shake" : undefined}>
        <g className="hq-float">
          <circle r={21} />
          <text y={5}>{gas}</text>
        </g>
      </g>
    </g>
  );
}

/** A red blood cell; `o2` (0–1) blends it from dark red to bright red. */
export function RedCell({
  at,
  from,
  r,
  o2,
  reduced,
  ms,
  children,
}: {
  at: Pt;
  from?: Pt;
  r: number;
  o2: number;
  reduced: boolean;
  ms: number;
  children?: ReactNode;
}) {
  const arrived = useArrive(from);
  const pct = Math.round(Math.max(0, Math.min(1, o2)) * 100);
  return (
    <g style={moveStyle(arrived ? at : (from ?? at), ms, reduced)} aria-hidden="true">
      <circle
        r={r}
        fill={`color-mix(in srgb, var(--lh-blood-bright) ${pct}%, var(--lh-blood-shadow))`}
        stroke="rgba(0,0,0,0.18)"
        strokeWidth={2}
        style={{ transition: reduced ? "none" : "fill 0.6s" }}
      />
      <circle r={r * 0.5} fill="rgba(0,0,0,0.12)" />
      <ellipse
        cx={-r * 0.3}
        cy={-r * 0.45}
        rx={r * 0.28}
        ry={r * 0.12}
        fill="#fff"
        opacity={0.35}
      />
      {children}
    </g>
  );
}

const FLOW_ARROW_W = 12;
const FLOW_GAP = 5;

/**
 * SVG label whose arrows are drawn as arrowhead paths instead of "→" characters. Arrows sit between
 * consecutive `parts` (and after the last one with `trailingArrow`). Text widths are measured so the
 * arrows follow the words; jsdom has no text metrics, so a character-count estimate is the fallback.
 */
export function FlowLabel({
  parts,
  trailingArrow = false,
  x,
  y,
  anchor = "start",
  className,
  fontSize,
  stroke = "var(--lh-text-primary)",
}: {
  parts: readonly string[];
  trailingArrow?: boolean;
  x: number;
  y: number;
  anchor?: "start" | "end";
  className: string;
  fontSize: number;
  stroke?: string;
}) {
  const refs = useRef<(SVGTextElement | null)[]>([]);
  const partsKey = parts.join("|");
  const [widths, setWidths] = useState<number[]>(() =>
    parts.map((t) => t.length * fontSize * 0.68),
  );
  useLayoutEffect(() => {
    const next = partsKey.split("|").map((t, i) => {
      const el = refs.current[i];
      return typeof el?.getComputedTextLength === "function"
        ? el.getComputedTextLength()
        : t.length * fontSize * 0.68;
    });
    setWidths((w) => (w.length === next.length && w.every((v, i) => v === next[i]) ? w : next));
  }, [partsKey, fontSize]);
  const arrowCount = parts.length - 1 + (trailingArrow ? 1 : 0);
  const arrowSlot = FLOW_GAP + FLOW_ARROW_W + FLOW_GAP;
  const total = widths.reduce((a, b) => a + b, 0) + arrowCount * arrowSlot;
  let cursor = anchor === "end" ? x - total : x;
  const out: ReactNode[] = [];
  parts.forEach((t, i) => {
    out.push(
      <text
        key={`t${i}`}
        ref={(el) => {
          refs.current[i] = el;
        }}
        className={className}
        x={cursor}
        y={y}
        style={{ textAnchor: "start" }}
      >
        {t}
      </text>,
    );
    cursor += widths[i];
    if (i < parts.length - 1 || trailingArrow) {
      out.push(
        <path
          key={`a${i}`}
          aria-hidden="true"
          d={`M${cursor + FLOW_GAP} ${y - fontSize * 0.35} h${FLOW_ARROW_W} m-4.5 -4 l4.5 4 l-4.5 4`}
          fill="none"
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />,
      );
      cursor += arrowSlot;
    }
  });
  return <>{out}</>;
}

/**
 * A bobbing arrow pointing up at whichever element inside `container` carries `data-hand`, following it as
 * the step changes.
 */
export function PointerHand({ container }: { container: RefObject<HTMLElement | null> }) {
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  // Measure after every render (next frame), again once gliding pieces have landed, and on resize.
  useEffect(() => {
    const measure = () => {
      const box = container.current;
      const target = box?.querySelector<Element>("[data-hand='true']");
      if (!box || !target) {
        setPos((p) => (p ? null : p));
        return;
      }
      const r = target.getBoundingClientRect();
      const c = box.getBoundingClientRect();
      const next = { left: r.left - c.left + r.width / 2 - 17, top: r.bottom - c.top + 2 };
      setPos((p) => (p && p.left === next.left && p.top === next.top ? p : next));
    };
    const raf = requestAnimationFrame(measure);
    const id = setTimeout(measure, FLY_MS + 50);
    addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(id);
      removeEventListener("resize", measure);
    };
  });
  if (!pos) return null;
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "absolute",
        zIndex: 2,
        display: "flex",
        color: "var(--lh-relic-gold-text)",
        pointerEvents: "none",
        filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.25))",
        animation: `${poke} 1s ease-in-out infinite`,
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      }}
      style={pos}
    >
      <ArrowIcon size={34} sx={{ transform: "rotate(-90deg)" }} />
    </Box>
  );
}
