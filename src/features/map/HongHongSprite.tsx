"use client";

import { useId } from "react";
import { Box } from "@mui/material";
import { mapPalette } from "@/styles/mapPalette";

export interface HongHongSpriteProps {
  running?: boolean;
  facing?: 1 | -1;
  atNode?: boolean;
  durMs?: number;
}

export default function HongHongSprite({
  running = false,
  facing = 1,
  atNode = false,
  durMs = 330,
}: HongHongSpriteProps) {
  // Gradient ids must be unique per instance and valid inside url(#…).
  const uid = `hh${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <Box
      className={`hh${running ? " running" : ""}${atNode ? " at-node" : ""}`}
      sx={{
        position: "absolute",
        width: 64,
        height: 76,
        transform: atNode ? "translate(calc(-50% - 58px), -72%)" : "translate(-50%, -92%)",
        transitionProperty: "left, top, transform",
        transitionTimingFunction: "linear",
        transitionDuration: `${durMs}ms`,
        zIndex: 2,
        pointerEvents: "none",
        "@media (prefers-reduced-motion: reduce)": {
          animation: "none !important",
          transition: "none !important",
          "& *": {
            animation: "none !important",
            transition: "none !important",
          },
        },
      }}
    >
      {/* Soft ground shadow */}
      <Box
        className="hh-shadow"
        sx={{
          position: "absolute",
          left: "50%",
          bottom: "-3px",
          width: 42,
          height: 10,
          ml: "-21px",
          borderRadius: "50%",
          backgroundColor: mapPalette.hongHong.shadow,
        }}
      />

      {/* Facing flip container */}
      <Box
        className={`hh-flip${facing < 0 ? " left" : ""}`}
        sx={{
          display: "block",
          width: "100%",
          height: "100%",
          transition: "transform 0.18s",
          transform: facing < 0 ? "scaleX(-1)" : "none",
        }}
      >
        {/* Bobbing or hopping body container */}
        <Box
          className="hh-body"
          sx={{
            display: "block",
            width: "100%",
            height: "100%",
            animation: running
              ? "hh-hop 0.33s ease-in-out infinite"
              : "hh-bob 2.4s ease-in-out infinite",
            "@keyframes hh-bob": {
              "0%, 100%": { transform: "translateY(0)" },
              "50%": { transform: "translateY(-4px)" },
            },
            "@keyframes hh-hop": {
              "0%, 100%": { transform: "translateY(0)" },
              "50%": { transform: "translateY(-13px)" },
            },
          }}
        >
          <svg
            className="hh-svg"
            viewBox="0 0 100 120"
            aria-hidden="true"
            style={{ display: "block", width: "100%", height: "100%", overflow: "visible" }}
          >
            <defs>
              <radialGradient id={`${uid}-rim`} cx="34%" cy="28%" r="78%">
                <stop offset="0%" stopColor={mapPalette.hongHong.rimLight} />
                <stop offset="100%" stopColor={mapPalette.hongHong.rimDark} />
              </radialGradient>
              <radialGradient id={`${uid}-center`} cx="50%" cy="56%" r="60%">
                <stop offset="0%" stopColor={mapPalette.hongHong.centerLight} />
                <stop offset="100%" stopColor={mapPalette.hongHong.centerMid} />
              </radialGradient>
            </defs>

            {/* Legs with walking animation when running */}
            <g
              className="leg leg-l"
              style={{
                animation: running ? "hh-legs 0.33s linear infinite" : "none",
                transformOrigin: "42px 92px",
              }}
            >
              <path
                d="M42 92 L39 108"
                stroke={mapPalette.hongHong.limb}
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse cx="35" cy="111" rx="9" ry="5.5" fill={mapPalette.hongHong.boot} />
              <ellipse
                cx="32"
                cy="109"
                rx="3"
                ry="1.6"
                fill={mapPalette.hongHong.highlight}
                opacity="0.45"
              />
            </g>
            <g
              className="leg leg-r"
              style={{
                animation: running ? "hh-legs 0.33s linear infinite reverse" : "none",
                transformOrigin: "58px 92px",
              }}
            >
              <path
                d="M58 92 L61 108"
                stroke={mapPalette.hongHong.limb}
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse cx="65" cy="111" rx="9" ry="5.5" fill={mapPalette.hongHong.boot} />
              <ellipse
                cx="62"
                cy="109"
                rx="3"
                ry="1.6"
                fill={mapPalette.hongHong.highlight}
                opacity="0.45"
              />
            </g>

            {/* Left resting arm with glove */}
            <path
              d="M13 62 C6 68 4 76 6 83"
              stroke={mapPalette.hongHong.limb}
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
            <circle
              cx="6"
              cy="86"
              r="5.5"
              fill={mapPalette.hongHong.glove}
              stroke={mapPalette.hongHong.limb}
              strokeWidth="1.5"
            />

            {/* Right waving arm with glove */}
            <g
              className="arm-wave"
              style={{
                transformOrigin: "87px 56px",
                animation: running ? "none" : "hh-wave 2.6s ease-in-out infinite",
              }}
            >
              <path
                d="M87 56 C94 50 96 43 95 36"
                stroke={mapPalette.hongHong.limb}
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <circle
                cx="95"
                cy="32"
                r="5.5"
                fill={mapPalette.hongHong.glove}
                stroke={mapPalette.hongHong.limb}
                strokeWidth="1.5"
              />
            </g>

            {/* Erythrocyte body: glossy darker rim */}
            <circle
              cx="50"
              cy="56"
              r="40"
              fill={`url(#${uid}-rim)`}
              stroke={mapPalette.hongHong.rimStroke}
              strokeWidth="2.5"
            />

            {/* Spec U8: biconcave depression, paler than the rim */}
            <ellipse cx="50" cy="58" rx="26" ry="25" fill={`url(#${uid}-center)`} />
            {/* Inner lip shadow gives the depression depth */}
            <path
              d="M25 54 A26 25 0 0 1 72 46"
              stroke={mapPalette.hongHong.centerShade}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />

            {/* Glossy highlights */}
            <ellipse
              cx="30"
              cy="30"
              rx="11"
              ry="5.5"
              fill={mapPalette.hongHong.highlight}
              opacity="0.85"
              transform="rotate(-35 30 30)"
            />
            <circle cx="44" cy="22" r="2.6" fill={mapPalette.hongHong.highlight} opacity="0.8" />

            {/* Eyes */}
            <ellipse
              cx="40"
              cy="53"
              rx="7"
              ry="9"
              fill={mapPalette.hongHong.eyeWhite}
              stroke={mapPalette.hongHong.eye}
              strokeWidth="1.2"
            />
            <ellipse
              cx="60"
              cy="53"
              rx="7"
              ry="9"
              fill={mapPalette.hongHong.eyeWhite}
              stroke={mapPalette.hongHong.eye}
              strokeWidth="1.2"
            />
            <circle cx="41.5" cy="55" r="5" fill={mapPalette.hongHong.eye} />
            <circle cx="61.5" cy="55" r="5" fill={mapPalette.hongHong.eye} />
            <circle cx="43.5" cy="52.5" r="2" fill={mapPalette.hongHong.eyeSparkle} />
            <circle cx="63.5" cy="52.5" r="2" fill={mapPalette.hongHong.eyeSparkle} />
            <circle cx="39.8" cy="57.8" r="0.9" fill={mapPalette.hongHong.eyeSparkle} />
            <circle cx="59.8" cy="57.8" r="0.9" fill={mapPalette.hongHong.eyeSparkle} />

            {/* Cheek blush */}
            <ellipse
              cx="30"
              cy="66"
              rx="5.5"
              ry="3.2"
              fill={mapPalette.hongHong.blush}
              opacity="0.85"
            />
            <ellipse
              cx="70"
              cy="66"
              rx="5.5"
              ry="3.2"
              fill={mapPalette.hongHong.blush}
              opacity="0.85"
            />

            {/* Open smile with tongue */}
            <path
              d="M43 66 Q50 76 57 66 Z"
              fill={mapPalette.hongHong.mouth}
              stroke={mapPalette.hongHong.mouth}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <ellipse cx="50" cy="70.5" rx="3.6" ry="2.2" fill={mapPalette.hongHong.tongue} />
          </svg>
        </Box>
      </Box>

      <style jsx global>{`
        @keyframes hh-legs {
          0%,
          100% {
            transform: rotate(22deg);
          }
          50% {
            transform: rotate(-22deg);
          }
        }
        @keyframes hh-wave {
          0%,
          70%,
          100% {
            transform: rotate(0deg);
          }
          80% {
            transform: rotate(-16deg);
          }
          90% {
            transform: rotate(12deg);
          }
        }
      `}</style>
    </Box>
  );
}
