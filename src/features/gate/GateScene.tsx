"use client";

import { Box } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { BADGE_COLORS, BADGE_KINDS, BADGE_PATHS } from "@/features/certificate/badges";
import { tokens } from "@/styles/color";

const spin = keyframes`
  to { transform: rotate(360deg); }
`;
const glow = keyframes`
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
`;
const wave = keyframes`
  0%, 100% { transform: skewY(0deg); }
  50% { transform: skewY(-8deg); }
`;

const STONE = tokens.neutral[100];
const STONE_LINE = tokens.neutral[300];
const LEDGE = tokens.neutral[200];
const GOLD = tokens.premium[300];
const GOLD_DEEP = tokens.premium[700];
const WOOD_DARK = "#7C4A26";
const ROOF = tokens.info[400];

/** Emblem slot centres in viewBox units, in chapter order (drop · shield · heart). */
export const EMBLEM_SLOTS = [
  { x: 300, y: 166 },
  { x: 277, y: 206 },
  { x: 323, y: 206 },
] as const;

export const GATE_VIEWBOX = { width: 600, height: 330 } as const;

/**
 * The castle gate of "Giải mã Sự sống": a stone wall with a wooden double door and an
 * emblem holding one slot per relic. `lit[i]` lights relic i's slot; `open` swings the
 * leaves aside and lets the light through. Purely decorative (aria-hidden); the seals
 * and the relic tray carry the interaction.
 */
export default function GateScene({ lit, open }: { lit: boolean[]; open: boolean }) {
  return (
    <Box
      component="svg"
      data-testid="gate-scene"
      data-open={open ? "true" : "false"}
      viewBox={`0 0 ${GATE_VIEWBOX.width} ${GATE_VIEWBOX.height}`}
      aria-hidden
      sx={{
        width: "100%",
        maxWidth: 620,
        display: "block",
        overflow: "visible",
        "& .leaf": {
          transformBox: "fill-box",
          transition: "transform 1.3s cubic-bezier(.6,.05,.3,1) .5s, filter 1.3s .5s",
        },
        "& .leaf-l": { transformOrigin: "left center" },
        "& .leaf-r": { transformOrigin: "right center" },
        "& .rays": { opacity: 0, transformOrigin: "300px 210px", transition: "opacity .8s .7s" },
        "& .emblem": {
          transformOrigin: "300px 192px",
          transition: "transform .6s, opacity .5s .4s",
        },
        "& .flag": {
          transformBox: "fill-box",
          transformOrigin: "left center",
          animation: `${wave} 2.6s ease-in-out infinite`,
        },
        "& .slot-glow": { opacity: 0, transition: "opacity .5s" },
        "& .slot-shape": { fill: STONE_LINE, transition: "fill .5s .6s" },
        "& .slot.on .slot-glow": {
          opacity: 1,
          animation: `${glow} 2.2s ease-in-out .6s infinite both`,
        },
        ...(open && {
          "& .leaf-l": {
            transformOrigin: "left center",
            transform: "scaleX(.12) skewY(6deg)",
            filter: "brightness(.7)",
          },
          "& .leaf-r": {
            transformOrigin: "right center",
            transform: "scaleX(.12) skewY(-6deg)",
            filter: "brightness(.7)",
          },
          "& .rays": {
            opacity: 1,
            transformOrigin: "300px 210px",
            transition: "opacity .8s .7s",
            animation: `${spin} 14s linear infinite`,
          },
          "& .emblem": { transform: "scale(1.25)", opacity: 0 },
        }),
        "@media (prefers-reduced-motion: reduce)": {
          "& *": {
            animation: "none !important",
            transitionDuration: ".01ms !important",
            transitionDelay: "0s !important",
          },
        },
      }}
    >
      <defs>
        <radialGradient id="gate-light" cx="50%" cy="60%" r="60%">
          <stop offset="0" stopColor="#FFF6D6" />
          <stop offset=".55" stopColor="#F6D27A" />
          <stop offset="1" stopColor={GOLD} />
        </radialGradient>
        <linearGradient id="gate-wood-l" x1="0" x2="1">
          <stop offset="0" stopColor="#8E5530" />
          <stop offset="1" stopColor="#B57643" />
        </linearGradient>
        <linearGradient id="gate-wood-r" x1="1" x2="0">
          <stop offset="0" stopColor="#8E5530" />
          <stop offset="1" stopColor="#B57643" />
        </linearGradient>
        <clipPath id="gate-arch">
          <path d="M200 330V180a100 100 0 0 1 200 0v150z" />
        </clipPath>
        <filter id="gate-blur">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* Clouds */}
      <g fill={tokens.neutral[0]} stroke={LEDGE} strokeWidth="2">
        <path d="M20 318c-14 0-18-22 0-24 2-18 30-22 38-8 12-12 34-4 32 12 16 0 18 20 2 20z" />
        <path d="M500 320c-12 0-16-20 0-22 4-16 28-18 36-6 12-10 32-2 30 12 16 2 16 18 0 18z" />
      </g>

      {/* Towers */}
      {[
        { x: 70, flag: BADGE_COLORS.drop },
        { x: 460, flag: BADGE_COLORS.shield },
      ].map(({ x, flag }) => (
        <g key={x}>
          <rect
            x={x}
            y="120"
            width="70"
            height="200"
            rx="4"
            fill={STONE}
            stroke={STONE_LINE}
            strokeWidth="3"
          />
          <path
            d={`M${x - 10} 124 ${x + 35} 52 ${x + 80} 124z`}
            fill={ROOF}
            stroke={tokens.info[500]}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d={`M${x + 35} 52V30`} stroke={tokens.neutral[600]} strokeWidth="3" />
          <path className="flag" d={`M${x + 36} 30h22l-6 7 6 7h-22z`} fill={flag} />
          <rect x={x + 24} y="160" width="22" height="34" rx="11" fill={WOOD_DARK} />
        </g>
      ))}

      {/* Wall */}
      <path d="M130 330V110h340v220z" fill={STONE} stroke={STONE_LINE} strokeWidth="3" />
      <path
        d="M130 150h70M400 150h70M130 200h70M400 200h70M130 250h70M400 250h70M130 300h70M400 300h70M165 110v40M435 110v40M150 150v50M450 150v50M170 200v50M430 200v50M150 250v50M450 250v50"
        stroke={STONE_LINE}
        strokeWidth="2"
        opacity=".8"
      />
      <path
        d="M122 110h356l-10-22H132z"
        fill={LEDGE}
        stroke={STONE_LINE}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <g fill={STONE} stroke={STONE_LINE} strokeWidth="3">
        {[138, 202, 364, 428].map((x) => (
          <rect key={x} x={x} y="70" width="34" height="22" rx="3" />
        ))}
      </g>

      {/* Crown over the arch */}
      <path
        d="M262 74l14-30 24 22 24-22 14 30z"
        fill={GOLD}
        stroke={GOLD_DEEP}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="300" cy="58" r="7" fill="#FFF6D6" stroke={GOLD_DEEP} strokeWidth="2.5" />

      {/* Arch frame */}
      <path d="M188 330V180a112 112 0 0 1 224 0v150" fill="none" stroke={GOLD} strokeWidth="16" />
      <path
        d="M188 330V180a112 112 0 0 1 224 0v150"
        fill="none"
        stroke={GOLD_DEEP}
        strokeWidth="3"
      />

      {/* Light behind the doors, then the two leaves */}
      <g clipPath="url(#gate-arch)">
        <rect x="200" y="70" width="200" height="270" fill="url(#gate-light)" />
        <g className="rays" fill="#FFFDF2">
          <path d="M300 210 270 60h60z" />
          <path d="M300 210 420 120v60z" />
          <path d="M300 210 180 120v60z" />
          <path d="M300 210 230 330h-60z" opacity=".6" />
          <path d="M300 210 370 330h60z" opacity=".6" />
        </g>
        <g className="leaf leaf-l">
          <path
            d="M200 330V180A100 100 0 0 1 300 80v250z"
            fill="url(#gate-wood-l)"
            stroke={WOOD_DARK}
            strokeWidth="3"
          />
          <path
            d="M225 330V130M250 330V102M275 330V86"
            stroke={WOOD_DARK}
            strokeWidth="2"
            opacity=".55"
          />
          <path d="M200 170h100M200 280h100" stroke={tokens.neutral[600]} strokeWidth="7" />
        </g>
        <g className="leaf leaf-r">
          <path
            d="M400 330V180A100 100 0 0 0 300 80v250z"
            fill="url(#gate-wood-r)"
            stroke={WOOD_DARK}
            strokeWidth="3"
          />
          <path
            d="M375 330V130M350 330V102M325 330V86"
            stroke={WOOD_DARK}
            strokeWidth="2"
            opacity=".55"
          />
          <path d="M300 170h100M300 280h100" stroke={tokens.neutral[600]} strokeWidth="7" />
        </g>
      </g>

      {/* Emblem: one slot per relic */}
      <g className="emblem">
        <circle
          cx="300"
          cy="192"
          r="58"
          fill={tokens.premium[100]}
          stroke={GOLD_DEEP}
          strokeWidth="4"
        />
        <circle
          cx="300"
          cy="192"
          r="47"
          fill="none"
          stroke={GOLD}
          strokeWidth="3"
          strokeDasharray="4 6"
        />
        {BADGE_KINDS.map((kind, i) => (
          <g
            key={kind}
            className={lit[i] ? "slot on" : "slot"}
            data-testid="gate-slot"
            data-lit={lit[i] ? "true" : "false"}
            transform={`translate(${EMBLEM_SLOTS[i].x} ${EMBLEM_SLOTS[i].y})`}
          >
            <circle
              className="slot-glow"
              r="22"
              fill={BADGE_COLORS[kind]}
              filter="url(#gate-blur)"
            />
            <circle r="17" fill={tokens.premium[50]} stroke={GOLD_DEEP} strokeWidth="2.5" />
            <path
              className="slot-shape"
              transform="scale(.42)"
              d={BADGE_PATHS[kind]}
              style={lit[i] ? { fill: BADGE_COLORS[kind] } : undefined}
            />
          </g>
        ))}
      </g>

      {/* Steps */}
      <path d="M170 330h260l-12-10H182z" fill={LEDGE} stroke={STONE_LINE} strokeWidth="2" />
    </Box>
  );
}
