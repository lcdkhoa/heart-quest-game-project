"use client";

import { Box, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import ModernButton from "@/components/ModernButton";
import { ALVEOLAR_LEFTOVER, ALVEOLUS_ROUNDS, ARRIVING_CELL, BREATH_IN, type Gas } from "./content";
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

type Side = "alv" | "cell";
type Phase = "inhale" | "exchange" | "exhale" | "done";

interface Bubble {
  id: number;
  gas: Gas;
  side: Side;
  slot: number;
  from?: Pt;
  /** Breathed out: drifting up before it is removed. */
  gone?: boolean;
  shake: number;
}

const BG = "/images/rescue/phe-nang.webp";
const CX = 320;
const CY = 312;
const CELL_R = 40;
const ENTER_X = -80;
const EXIT_X = 760;
const CELL_MS = 900;
const ALV: readonly Pt[] = [
  [240, 110],
  [320, 88],
  [400, 110],
  [270, 165],
  [370, 165],
  [450, 165],
  [190, 165],
];
// Bubbles ride on a ring around the red cell, never on top of each other.
const RING: readonly Pt[] = [
  [-62, 0],
  [62, 0],
  [-31, -36],
  [31, -36],
  [-31, 36],
  [31, 36],
];
const STEP: Record<Phase, number> = { inhale: 0, exchange: 1, exhale: 2, done: 3 };

const slotAt = (side: Side, slot: number, cellX: number): Pt =>
  side === "alv" ? ALV[slot] : [cellX + RING[slot][0], CY + RING[slot][1]];

/** First slot on `side` not taken by a bubble or held by one still flying away from it. */
function freeSlot(side: Side, bubbles: readonly Bubble[], held: readonly Hold[]): number {
  const used = new Set([
    ...bubbles.filter((b) => b.side === side && !b.gone).map((b) => b.slot),
    ...held.filter((h) => h.side === side).map((h) => h.slot),
  ]);
  const n = side === "alv" ? ALV.length : RING.length;
  for (let i = 0; i < n; i++) if (!used.has(i)) return i;
  return 0;
}

interface Hold {
  id: number;
  side: Side;
  slot: number;
}

/** Red cell tint by the O₂ it carries: 1 (arrival) dark red, 3 bright red. */
const cellO2 = (n: number) => (n <= 0 ? 0 : ((n - 1) / 2) * 0.9 + 0.1);

/** Chặng 1: breathe in, let the right gases diffuse across the wall, breathe out; two red cells. */
export default function AlveolusStage({
  paused,
  compact,
  onWrong,
  onStep,
  onClear,
}: RescueStageProps) {
  const reduced = useReducedMotion();
  const later = useLater();
  // Ids 0..n-1 belong to the first cell's load.
  const nextId = useRef(ARRIVING_CELL.length);
  const box = useRef<HTMLDivElement>(null);
  const arriving = (): Bubble[] =>
    ARRIVING_CELL.map((gas, slot) => ({
      id: nextId.current++,
      gas,
      side: "cell",
      slot,
      from: slotAt("cell", slot, ENTER_X),
      shake: 0,
    }));
  const [bubbles, setBubbles] = useState<Bubble[]>(() =>
    ARRIVING_CELL.map((gas, slot) => ({ id: slot, gas, side: "cell", slot, shake: 0 })),
  );
  const [held, setHeld] = useState<Hold[]>([]);
  const [phase, setPhase] = useState<Phase>("inhale");
  const [round, setRound] = useState(0);
  const [busy, setBusy] = useState(false);
  const [air, setAir] = useState(false);
  const [cellX, setCellX] = useState(CX);
  const [cellFrom, setCellFrom] = useState<Pt | undefined>(undefined);

  useEffect(() => onStep(STEP[phase]), [phase, onStep]);

  const inCell = bubbles.filter((b) => b.side === "cell" && !b.gone);
  const o2InCell = inCell.filter((b) => b.gas === "O₂").length;

  const inhale = () => {
    if (phase !== "inhale" || busy || paused) return;
    const gases = round > 0 ? [...BREATH_IN, ALVEOLAR_LEFTOVER] : [...BREATH_IN];
    const next = [...bubbles];
    gases.forEach((gas, i) => {
      const slot = freeSlot("alv", next, held);
      next.push({
        id: nextId.current++,
        gas,
        side: "alv",
        slot,
        from: [300 + i * 20, -30],
        shake: 0,
      });
    });
    setBubbles(next);
    setAir(true);
    setPhase("exchange");
  };

  const tap = (b: Bubble) => {
    if (phase !== "exchange" || busy || paused || b.gone) return;
    const ok = (b.gas === "O₂" && b.side === "alv") || (b.gas === "CO₂" && b.side === "cell");
    if (!ok) {
      setBubbles((all) => all.map((x) => (x.id === b.id ? { ...x, shake: x.shake + 1 } : x)));
      onWrong();
      return;
    }
    const to: Side = b.side === "alv" ? "cell" : "alv";
    const hold: Hold = { id: b.id, side: b.side, slot: b.slot };
    const slot = freeSlot(to, bubbles, held);
    const next = bubbles.map((x) => (x.id === b.id ? { ...x, side: to, slot } : x));
    setBubbles(next);
    setHeld((h) => [...h, hold]);
    later(() => setHeld((h) => h.filter((x) => x !== hold)), FLY_MS);
    const cell = next.filter((x) => x.side === "cell" && !x.gone);
    if (cell.length === ARRIVING_CELL.length && cell.every((x) => x.gas === "O₂"))
      setPhase("exhale");
  };

  const exhale = () => {
    if (phase !== "exhale" || busy || paused) return;
    setBusy(true);
    setAir(false);
    setBubbles((all) => all.map((b) => (b.side === "alv" ? { ...b, gone: true } : b)));
    later(() => {
      setBubbles((all) => all.filter((b) => !b.gone));
      setCellX(EXIT_X);
      later(() => {
        const r = round + 1;
        setRound(r);
        if (r >= ALVEOLUS_ROUNDS) {
          setBubbles([]);
          setPhase("done");
          onClear();
          return;
        }
        // A new red cell rolls in from the left with its own load of gases.
        setBubbles(arriving());
        setCellFrom([ENTER_X, CY]);
        setCellX(CX);
        setPhase("inhale");
        later(() => setBusy(false), CELL_MS);
      }, CELL_MS);
    }, FLY_MS);
  };

  const view = compact ? "140 0 360 380" : "0 0 640 380";
  const hand = !busy && !paused;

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
          viewBox={view}
          role="group"
          aria-label="Phế nang và mao mạch phổi"
          sx={{
            ...sceneSx,
            "& .hq-air": {
              fill: "#fff",
              opacity: air ? 0.35 : 0,
              transition: reduced ? "none" : "opacity 0.7s",
            },
          }}
        >
          <image
            className="hq-bg"
            href={BG}
            x={-395.5}
            y={0}
            width={1431}
            height={380}
            preserveAspectRatio="none"
          />
          <ellipse className="hq-air" cx={320} cy={120} rx={250} ry={130} />
          <text className="hq-tag" x={320} y={30} textAnchor="middle">
            PHẾ NANG
          </text>
          <path className="hq-flow" d="M0 290 H640" />
          <path className="hq-flow" d="M0 338 H640" />
          <FlowLabel
            parts={["MAO MẠCH PHỔI"]}
            trailingArrow
            x={494}
            y={372}
            anchor="end"
            className="hq-tag"
            fontSize={12}
          />
          {phase !== "done" && (
            <RedCell
              key={round}
              at={[cellX, CY]}
              from={cellFrom}
              r={CELL_R}
              o2={cellO2(o2InCell)}
              reduced={reduced}
              ms={CELL_MS}
            />
          )}
          {bubbles.map((b) => {
            const at = slotAt(b.side, b.slot, cellX);
            return (
              <GasBubble
                key={b.id}
                gas={b.gas}
                at={b.gone ? [at[0], -60] : at}
                from={b.from}
                label={`${b.gas} ${b.side === "alv" ? "trong phế nang" : "trong hồng cầu"}`}
                reduced={reduced}
                ms={b.side === "cell" && (busy || cellX !== CX) ? CELL_MS : FLY_MS}
                faded={b.gone}
                shakeKey={b.shake}
                onActivate={() => tap(b)}
              />
            );
          })}
        </Box>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, alignItems: "center", mt: 1.5 }}>
        <ModernButton
          onClick={inhale}
          disabled={phase !== "inhale" || busy}
          data-hand={hand && phase === "inhale" ? "true" : undefined}
        >
          Hít vào
        </ModernButton>
        <ModernButton
          buttonVariant="secondary"
          onClick={exhale}
          disabled={phase !== "exhale" || busy}
          data-hand={hand && phase === "exhale" ? "true" : undefined}
        >
          Thở ra
        </ModernButton>
        <Typography sx={{ fontWeight: 700, color: "text.secondary" }}>
          {phase === "done"
            ? "Hoàn thành!"
            : `Hồng cầu ${Math.min(round + 1, ALVEOLUS_ROUNDS)}/${ALVEOLUS_ROUNDS} · O₂ trong hồng cầu: ${o2InCell}/${ARRIVING_CELL.length}`}
        </Typography>
      </Box>
      {!paused && <PointerHand container={box} />}
    </Box>
  );
}
