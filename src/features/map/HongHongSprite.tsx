"use client";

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
            {/* Legs with walking animation when running */}
            <g
              className="leg leg-l"
              style={{
                animation: running ? "hh-legs 0.33s linear infinite" : "none",
                transformOrigin: "42px 92px",
              }}
            >
              <path
                d="M42 92 L39 110"
                stroke={mapPalette.hongHong.limb}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse cx="36" cy="112" rx="8" ry="4.5" fill={mapPalette.hongHong.foot} />
            </g>
            <g
              className="leg leg-r"
              style={{
                animation: running ? "hh-legs 0.33s linear infinite reverse" : "none",
                transformOrigin: "58px 92px",
              }}
            >
              <path
                d="M58 92 L61 110"
                stroke={mapPalette.hongHong.limb}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse cx="64" cy="112" rx="8" ry="4.5" fill={mapPalette.hongHong.foot} />
            </g>

            {/* Left resting arm */}
            <path
              d="M13 62 C6 68 4 76 6 84"
              stroke={mapPalette.hongHong.limb}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />

            {/* Right waving arm */}
            <g
              className="arm-wave"
              style={{
                transformOrigin: "87px 56px",
                animation: running ? "none" : "hh-wave 2.6s ease-in-out infinite",
              }}
            >
              <path
                d="M87 56 C94 50 96 42 95 34"
                stroke={mapPalette.hongHong.limb}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
            </g>

            {/* Erythrocyte Body: Outer rim (darker) */}
            <circle cx="50" cy="56" r="40" fill={mapPalette.hongHong.bodyOuter} />
            <circle
              cx="50"
              cy="56"
              r="39"
              fill="none"
              stroke={mapPalette.hongHong.rimStroke}
              strokeWidth="2.5"
            />

            {/* Spec U8: Pale center biconcave depression */}
            <circle cx="50" cy="58" r="24" fill={mapPalette.hongHong.bodyCenter} />

            {/* Surface Highlight */}
            <ellipse
              cx="36"
              cy="30"
              rx="13"
              ry="6"
              fill={mapPalette.hongHong.highlight}
              opacity="0.65"
              transform="rotate(-28 36 30)"
            />

            {/* Eyes */}
            <ellipse cx="41" cy="54" rx="6" ry="7.5" fill="#FFFFFF" />
            <ellipse cx="59" cy="54" rx="6" ry="7.5" fill="#FFFFFF" />
            <circle cx="42.5" cy="55.5" r="4" fill={mapPalette.hongHong.eye} />
            <circle cx="60.5" cy="55.5" r="4" fill={mapPalette.hongHong.eye} />
            <circle cx="44" cy="53.5" r="1.4" fill={mapPalette.hongHong.eyeSparkle} />
            <circle cx="62" cy="53.5" r="1.4" fill={mapPalette.hongHong.eyeSparkle} />

            {/* Cheerful blush */}
            <ellipse cx="33" cy="65" rx="5" ry="3" fill={mapPalette.hongHong.blush} opacity="0.9" />
            <ellipse cx="67" cy="65" rx="5" ry="3" fill={mapPalette.hongHong.blush} opacity="0.9" />

            {/* Smile */}
            <path
              d="M44 67 Q50 72 56 67"
              stroke={mapPalette.hongHong.mouth}
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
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
