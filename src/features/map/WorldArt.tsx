"use client";

import Image from "next/image";
import { Box } from "@mui/material";
import { tokens } from "@/styles/color";
import { mapPalette } from "@/styles/mapPalette";
import {
  LANDSCAPE_SEG_PATHS,
  LANDSCAPE_VIEWBOX,
  LANDSCAPE_VESSEL_LENGTHS,
  PORTRAIT_SEG_PATHS,
  PORTRAIT_VIEWBOX,
  PORTRAIT_VESSEL_LENGTHS,
} from "./layout";

type Seg = "s1" | "s2" | "s3";
const SEGS: readonly Seg[] = ["s1", "s2", "s3"];

/** How long each vessel segment takes to fill. */
const FILL_DURATION: Record<Seg, string> = { s1: "1.35s", s2: "2s", s3: "0.82s" };

interface Ellipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/**
 * Fluffy fog bank: a ring of puffs around an elliptical core. The outline pass
 * sits under the fill pass so only the outer silhouette keeps its edge.
 */
function CloudBank({ cx, cy, rx, ry, gradientId }: Ellipse & { gradientId: string }) {
  const count = Math.max(8, Math.round((rx + ry) / 38));
  const base = Math.min(rx, ry);
  const puffs = Array.from({ length: count }, (_, k) => {
    const a = (k / count) * Math.PI * 2;
    const below = Math.sin(a) > 0.35;
    const r = base * (below ? 0.34 : 0.46) * (1 + 0.16 * Math.sin(k * 2.3));
    return {
      x: cx + rx * 0.74 * Math.cos(a),
      y: cy + ry * (below ? 0.6 : 0.66) * Math.sin(a),
      r,
    };
  });
  const core = { rx: rx * 0.86, ry: ry * 0.8 };
  const shapes = (
    <>
      <ellipse cx={cx} cy={cy} rx={core.rx} ry={core.ry} />
      {puffs.map((p, k) => (
        <circle key={k} cx={p.x} cy={p.y} r={p.r} />
      ))}
    </>
  );

  return (
    <>
      <g className="cloud-s" fill={mapPalette.fog.puffShade} transform={`translate(0 ${base / 9})`}>
        {shapes}
      </g>
      <g className="cloud-edge" fill="none" stroke={mapPalette.fog.puffEdge} strokeWidth="4">
        {shapes}
      </g>
      <g className="cloud" fill={`url(#${gradientId})`}>
        {shapes}
      </g>
    </>
  );
}

/** Everything that differs between the landscape and portrait boards. */
interface ArtSpec {
  id: "l" | "p";
  src: string;
  viewBox: { width: number; height: number };
  display: { xs: string; md: string };
  sizes: string;
  segPaths: Record<Seg, string>;
  segLengths: Record<Seg, number>;
  compass: { x: number; y: number; r: number; font: number };
  vessel: { out: number; core: number; dash: number; dashArray: string };
  fogLift: number;
  fog: { chapter2: Ellipse; chapter3: Ellipse; gate: Ellipse; treasure: Ellipse };
}

// Fog banks sit over the islands painted in each illustration.
const LANDSCAPE: ArtSpec = {
  id: "l",
  src: "/images/map/ban-do-ngang.webp",
  viewBox: LANDSCAPE_VIEWBOX,
  display: { xs: "none", md: "block" },
  sizes: "(min-width: 900px) 1200px, 1px",
  segPaths: LANDSCAPE_SEG_PATHS,
  segLengths: LANDSCAPE_VESSEL_LENGTHS,
  compass: { x: 70, y: 82, r: 30, font: 15 },
  vessel: { out: 26, core: 15, dash: 3, dashArray: "7 13" },
  fogLift: -14,
  fog: {
    chapter2: { cx: 895, cy: 380, rx: 292, ry: 158 },
    chapter3: { cx: 428, cy: 146, rx: 246, ry: 132 },
    gate: { cx: 758, cy: 102, rx: 128, ry: 84 },
    treasure: { cx: 1030, cy: 118, rx: 152, ry: 94 },
  },
};

const PORTRAIT: ArtSpec = {
  id: "p",
  src: "/images/map/ban-do-doc.webp",
  viewBox: PORTRAIT_VIEWBOX,
  display: { xs: "block", md: "none" },
  sizes: "(max-width: 899px) 560px, 1px",
  segPaths: PORTRAIT_SEG_PATHS,
  segLengths: PORTRAIT_VESSEL_LENGTHS,
  compass: { x: 34, y: 44, r: 20, font: 13 },
  vessel: { out: 22, core: 13, dash: 2.5, dashArray: "6 11" },
  fogLift: -12,
  fog: {
    chapter2: { cx: 160, cy: 402, rx: 112, ry: 72 },
    chapter3: { cx: 242, cy: 276, rx: 100, ry: 68 },
    gate: { cx: 113, cy: 168, rx: 96, ry: 66 },
    treasure: { cx: 250, cy: 75, rx: 90, ry: 60 },
  },
};

export interface IslandsUnlocked {
  chapter1: boolean;
  chapter2: boolean;
  chapter3: boolean;
  gate: boolean;
  treasure: boolean;
}

export interface WorldArtProps {
  vesselFill: 0 | 1 | 2 | 2.5 | 3;
  islandsUnlocked: IslandsUnlocked;
}

const fogStyle = (gone: boolean, translateY: number) => ({
  opacity: gone ? 0 : 1,
  transform: gone ? `scale(1.14) translateY(${translateY}px)` : "none",
  transformBox: "fill-box" as const,
  transformOrigin: "center" as const,
  transition: "opacity 0.9s ease, transform 0.9s ease",
  pointerEvents: "none" as const,
});

function vesselOffsets(vesselFill: WorldArtProps["vesselFill"], len: Record<Seg, number>) {
  return {
    s1: vesselFill >= 1 ? 0 : len.s1,
    s2: vesselFill >= 2 ? 0 : len.s2,
    s3: vesselFill >= 3 ? 0 : vesselFill >= 2.5 ? len.s3 * 0.5 : len.s3,
  };
}

function ArtLayer({ spec, vesselFill, islandsUnlocked }: WorldArtProps & { spec: ArtSpec }) {
  const { width, height } = spec.viewBox;
  const offsets = vesselOffsets(vesselFill, spec.segLengths);
  const gradientId = `cloud-puff-${spec.id}`;
  const { compass, vessel } = spec;
  const needle = { tip: compass.r * 0.8, half: compass.r * 0.24 };
  const fogs = [
    ["fog2", spec.fog.chapter2, islandsUnlocked.chapter2],
    ["fog3", spec.fog.chapter3, islandsUnlocked.chapter3],
    ["fogG", spec.fog.gate, islandsUnlocked.gate],
    ["fogT", spec.fog.treasure, islandsUnlocked.treasure],
  ] as const;

  return (
    <Box
      className={`world-${spec.id}`}
      aria-hidden="true"
      sx={{
        display: spec.display,
        position: "absolute",
        inset: 0,
        backgroundColor: "var(--lh-map-placeholder)",
      }}
    >
      <Image
        className="world-art"
        src={spec.src}
        alt=""
        fill
        sizes={spec.sizes}
        style={{ objectFit: "cover" }}
      />
      <Box
        component="svg"
        className="world"
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        sx={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <radialGradient id={gradientId} cx="40%" cy="30%" r="75%">
            <stop offset="0%" stopColor={mapPalette.fog.white} />
            <stop offset="62%" stopColor={mapPalette.fog.puffMid} />
            <stop offset="100%" stopColor={mapPalette.fog.puffShade} />
          </radialGradient>
        </defs>

        {/* 1. Compass Rose */}
        <g transform={`translate(${compass.x} ${compass.y})`}>
          <circle
            r={compass.r}
            fill={tokens.premium[50]}
            stroke={tokens.premium[500]}
            strokeWidth={compass.r / 10}
          />
          <path
            d={`M0 ${-needle.tip}L${needle.half} 0 0 ${needle.tip}${-needle.half} 0z`}
            fill={tokens.primary[600]}
          />
          <path
            d={`M0 ${-needle.tip}L${needle.half} 0H${-needle.half}z`}
            fill={tokens.accent[600]}
          />
          <circle r={compass.r / 10} fill={tokens.premium[50]} />
          <text
            x="0"
            y={-compass.r - 8}
            className="compass-t"
            fontFamily="'Baloo 2', sans-serif"
            fontWeight="700"
            fontSize={compass.font}
            fill={tokens.premium[800]}
            stroke={tokens.premium[50]}
            strokeWidth="3"
            paintOrder="stroke"
            textAnchor="middle"
          >
            B
          </text>
        </g>

        {/* 2. Fog of War (Mây che) — the islands are painted in the illustration */}
        {fogs.map(([cls, e, gone]) => (
          <g key={cls} className={`fog ${cls}`} style={fogStyle(gone, spec.fogLift)}>
            <CloudBank {...e} gradientId={gradientId} />
          </g>
        ))}

        {/* 3. Blood vessels (ON TOP OF FOG - Rule §2.3) */}
        {SEGS.map((seg) => (
          <path
            key={`out-${seg}`}
            className="v-out"
            d={spec.segPaths[seg]}
            fill="none"
            stroke={tokens.neutral[0]}
            strokeWidth={vessel.out}
            strokeLinecap="round"
          />
        ))}
        {SEGS.map((seg) => (
          <path
            key={`base-${seg}`}
            className="v-base"
            d={spec.segPaths[seg]}
            fill="none"
            stroke={tokens.neutral[200]}
            strokeWidth={vessel.core}
            strokeLinecap="round"
          />
        ))}
        {SEGS.map((seg) => (
          <path
            key={`fill-${seg}`}
            className={`v-fill v-fill-${seg}`}
            d={spec.segPaths[seg]}
            fill="none"
            stroke={tokens.accent[600]}
            strokeWidth={vessel.core}
            strokeLinecap="round"
            strokeDasharray={`${spec.segLengths[seg]} ${spec.segLengths[seg]}`}
            strokeDashoffset={offsets[seg]}
            style={{ transition: `stroke-dashoffset ${FILL_DURATION[seg]} linear 0.45s` }}
          />
        ))}
        {SEGS.map((seg) => (
          <path
            key={`dash-${seg}`}
            className="v-dash"
            d={spec.segPaths[seg]}
            fill="none"
            stroke={tokens.neutral[0]}
            strokeWidth={vessel.dash}
            strokeDasharray={vessel.dashArray}
            strokeLinecap="round"
            opacity="0.9"
          />
        ))}
      </Box>
    </Box>
  );
}

export default function WorldArt(props: WorldArtProps) {
  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      <ArtLayer spec={LANDSCAPE} {...props} />
      <ArtLayer spec={PORTRAIT} {...props} />
    </Box>
  );
}
