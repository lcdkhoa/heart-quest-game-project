"use client";

import Image from "next/image";
import { Box, ButtonBase } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { BADGE_COLORS, BADGE_KINDS, BADGE_PATHS } from "@/features/certificate/badges";

const glow = keyframes`
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
`;

const twinkle = keyframes`
  0%, 100% { opacity: 0; transform: scale(.2) rotate(0deg); }
  50% { opacity: 1; transform: scale(1) rotate(90deg); }
`;
const aura = keyframes`
  0%, 100% { transform: scale(.97); }
  50% { transform: scale(1.03); }
`;
const sweep = keyframes`
  0% { background-position: 0 -150%; }
  100% { background-position: 0 250%; }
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

/** The arched doorway on the closed artwork (viewBox units): the click target once ready. */
export const DOOR = { x: 630, y: 220, width: 415, height: 475 } as const;

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/** Twinkling stars around the door: [left %, top %, size px, delay s] within the door box. */
const STARS = [
  [4, 22, 22, 0],
  [96, 26, 20, 0.5],
  [-4, 58, 16, 1.1],
  [104, 62, 22, 0.3],
  [18, 4, 16, 0.8],
  [82, 6, 20, 1.4],
  [50, -6, 26, 0.2],
  [30, 40, 14, 1.7],
  [70, 44, 16, 0.9],
  [10, 90, 20, 1.3],
  [90, 88, 16, 0.6],
  [50, 74, 14, 1.9],
] as const;

const STAR_PATH = "M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9Z";

const SLOT_R = 40;

/**
 * The castle gate of "Giải mã Sự sống": painted artwork of the closed gate whose emblem has
 * one grey slot per relic. `lit[i]` paints relic i's slot in colour over the artwork; `open`
 * cross-fades to the open-gate artwork. While `ready` (every slot lit, gate still shut) the
 * doorway becomes a button that twinkles with fairy light, sheds `onDust` sparks under the
 * pointer and calls `onOpen` when pressed. Otherwise the scene is decorative.
 */
export default function GateScene({
  lit,
  open,
  ready = false,
  onOpen,
  onDust,
}: {
  lit: boolean[];
  open: boolean;
  ready?: boolean;
  onOpen?: () => void;
  onDust?: (x: number, y: number) => void;
}) {
  const lastDust = useRef(0);
  const dust = (e: ReactPointerEvent) => {
    if (!onDust || e.timeStamp - lastDust.current < 70) return;
    lastDust.current = e.timeStamp;
    onDust(e.clientX, e.clientY);
  };

  return (
    <Box
      data-testid="gate-scene"
      data-open={open ? "true" : "false"}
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
          transition: "opacity 1.1s cubic-bezier(.6,.05,.3,1) .15s, transform 1.4s ease-out .15s",
        },
        "& .slots": {
          opacity: open ? 0 : 1,
          transition: "opacity .4s .1s",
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
        aria-hidden
        src={CLOSED_SRC}
        alt=""
        fill
        priority
        sizes="(max-width: 800px) 100vw, 760px"
      />
      <Image
        className="art art-open"
        aria-hidden
        src={OPEN_SRC}
        alt=""
        fill
        sizes="(max-width: 800px) 100vw, 760px"
      />

      <Box
        component="svg"
        className="slots"
        aria-hidden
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

      {ready && (
        <ButtonBase
          data-testid="gate-door"
          aria-label="Mở cánh cổng kho báu"
          onClick={onOpen}
          onPointerMove={dust}
          onPointerEnter={dust}
          disableRipple
          sx={{
            position: "absolute",
            left: pct(DOOR.x, GATE_VIEWBOX.width),
            top: pct(DOOR.y, GATE_VIEWBOX.height),
            width: pct(DOOR.width, GATE_VIEWBOX.width),
            height: pct(DOOR.height, GATE_VIEWBOX.height),
            // Round-topped like the painted arch.
            borderRadius: "50% 50% 10px 10px / 34% 34% 10px 10px",
            cursor: "pointer",
            "& .aura": {
              position: "absolute",
              inset: "-4%",
              borderRadius: "inherit",
              pointerEvents: "none",
              border: "3px solid rgba(255,214,107,.85)",
              background:
                "radial-gradient(ellipse at 50% 55%, rgba(255,250,225,.55), rgba(255,214,107,.25) 50%, transparent 75%)",
              boxShadow: "0 0 18px 4px rgba(242,180,60,.55), inset 0 0 18px rgba(255,214,107,.6)",
              opacity: 0.6,
              animation: `${aura} 2.6s ease-in-out infinite`,
              transition: "opacity .3s, box-shadow .3s",
            },
            // A band of light rolling down the door on hover.
            "& .glint": {
              position: "absolute",
              inset: 0,
              borderRadius: "inherit",
              pointerEvents: "none",
              opacity: 0,
              background:
                "linear-gradient(transparent 30%, rgba(255,255,255,.75) 50%, transparent 70%) no-repeat",
              backgroundSize: "100% 60%",
              transition: "opacity .3s",
            },
            "& .star": {
              position: "absolute",
              pointerEvents: "none",
              fill: "#FFC93C",
              stroke: "#fff",
              strokeWidth: 1.5,
              filter: "drop-shadow(0 0 3px #F2A93B) drop-shadow(0 0 6px #fff)",
              opacity: 0,
              animation: `${twinkle} 2.4s ease-in-out infinite both`,
            },
            // Calm until the pointer (or focus) finds the door, then it lights up.
            "& .star:nth-of-type(2n)": { animationPlayState: "paused" },
            "&:hover, &.Mui-focusVisible": {
              "& .aura": {
                opacity: 1,
                animationDuration: "1.2s",
                boxShadow:
                  "0 0 36px 12px rgba(242,180,60,.75), inset 0 0 30px rgba(255,236,170,.9)",
              },
              "& .glint": { opacity: 1, animation: `${sweep} 1.4s ease-in-out infinite` },
              "& .star": { animationDuration: "1.3s", scale: "1.5", fill: "#FFB300" },
              "& .star:nth-of-type(2n)": { animationPlayState: "running" },
            },
            "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "primary.main" },
          }}
        >
          <span className="aura" aria-hidden />
          <span className="glint" aria-hidden />
          {STARS.map(([left, top, size, delay], k) => (
            <Box
              key={k}
              component="svg"
              className="star"
              viewBox="0 0 24 24"
              aria-hidden
              sx={{
                left: `${left}%`,
                top: `${top}%`,
                width: size,
                height: size,
                m: `${-size / 2}px 0 0 ${-size / 2}px`,
                animationDelay: `${delay}s`,
              }}
            >
              <path d={STAR_PATH} />
            </Box>
          ))}
        </ButtonBase>
      )}
    </Box>
  );
}
