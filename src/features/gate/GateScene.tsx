"use client";

import Image from "next/image";
import { Box } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { BADGE_COLORS, BADGE_KINDS, BADGE_PATHS } from "@/features/certificate/badges";

const glow = keyframes`
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
`;

const CLOSED_SRC = "/images/gate/cong-dong.webp";
const OPEN_SRC = "/images/gate/cong-mo.webp";

/** Overlay coordinate space: the artwork's source pixels (both images share it). */
export const GATE_VIEWBOX = { width: 1672, height: 940 } as const;

/** Centre of the door emblem on the closed artwork. */
export const EMBLEM_CENTER = { x: 835, y: 475 } as const;

/** Emblem slot centres in viewBox units, in chapter order (drop · shield · heart). */
export const EMBLEM_SLOTS = [
  { x: 835, y: 430 },
  { x: 777, y: 510 },
  { x: 893, y: 510 },
] as const;

const SLOT_R = 40;

/**
 * The castle gate of "Giải mã Sự sống": painted artwork of the closed gate whose emblem has
 * one grey slot per relic. `lit[i]` paints relic i's slot in colour over the artwork; `open`
 * cross-fades to the open-gate artwork. Purely decorative (aria-hidden); the seals and the
 * relic tray carry the interaction.
 */
export default function GateScene({ lit, open }: { lit: boolean[]; open: boolean }) {
  return (
    <Box
      data-testid="gate-scene"
      data-open={open ? "true" : "false"}
      aria-hidden
      sx={{
        position: "relative",
        width: "100%",
        maxWidth: 760,
        aspectRatio: `${GATE_VIEWBOX.width} / ${GATE_VIEWBOX.height}`,
        // Fade the painted cream edges into the card.
        maskImage: "radial-gradient(ellipse 58% 62% at 50% 48%, #000 70%, transparent 100%)",
        "& .art": { objectFit: "contain" },
        "& .art-open": {
          opacity: open ? 1 : 0,
          transform: open ? "scale(1)" : "scale(1.04)",
          transition: "opacity 1.3s cubic-bezier(.6,.05,.3,1) .5s, transform 1.6s ease-out .5s",
        },
        "& .slots": {
          opacity: open ? 0 : 1,
          transition: "opacity .5s .4s",
        },
        "& .slot-glow, & .slot-fill": { opacity: 0, transition: "opacity .5s .6s" },
        "& .slot.on .slot-fill": { opacity: 1 },
        "& .slot.on .slot-glow": {
          opacity: 1,
          animation: `${glow} 2.2s ease-in-out .6s infinite both`,
        },
        "@media (prefers-reduced-motion: reduce)": {
          "& *": {
            animation: "none !important",
            transitionDuration: ".01ms !important",
            transitionDelay: "0s !important",
          },
        },
      }}
    >
      <Image
        className="art"
        src={CLOSED_SRC}
        alt=""
        fill
        priority
        sizes="(max-width: 800px) 100vw, 760px"
      />
      <Image
        className="art art-open"
        src={OPEN_SRC}
        alt=""
        fill
        sizes="(max-width: 800px) 100vw, 760px"
      />

      <Box
        component="svg"
        className="slots"
        viewBox={`0 0 ${GATE_VIEWBOX.width} ${GATE_VIEWBOX.height}`}
        sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
      >
        <defs>
          <filter id="gate-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <radialGradient id="gate-slot-paper" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#FFFDF4" />
            <stop offset="1" stopColor={BADGE_COLORS.paper} />
          </radialGradient>
        </defs>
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
              r={SLOT_R + 8}
              fill={BADGE_COLORS[kind]}
              filter="url(#gate-blur)"
            />
            <g className="slot-fill">
              <circle r={SLOT_R - 2} fill="url(#gate-slot-paper)" />
              <path
                d={BADGE_PATHS[kind]}
                fill={BADGE_COLORS[kind]}
                stroke="#fff"
                strokeOpacity=".55"
                strokeWidth="2"
              />
            </g>
          </g>
        ))}
      </Box>
    </Box>
  );
}
