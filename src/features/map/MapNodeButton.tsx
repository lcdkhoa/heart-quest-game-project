"use client";

import { Box, ButtonBase } from "@mui/material";
import { BADGE_PATHS, type BadgeKind } from "@/features/certificate/badges";
import { tokens } from "@/styles/color";
import { buildWaypoints } from "./layout";
import type { MapNode } from "./mapModel";

export interface MapNodeButtonProps {
  node: MapNode;
  isPop?: boolean;
  isShake?: boolean;
  onPointerDown?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onTouchStart?: () => void;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

const LANDSCAPE_WPS = buildWaypoints("landscape");
const PORTRAIT_WPS = buildWaypoints("portrait");

export default function MapNodeButton({
  node,
  isPop = false,
  isShake = false,
  onPointerDown,
  onTouchStart,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
}: MapNodeButtonProps) {
  const wpL = LANDSCAPE_WPS[node.waypoint] ?? { x: 0, y: 0 };
  const wpP = PORTRAIT_WPS[node.waypoint] ?? { x: 0, y: 0 };

  const xl = `${(wpL.x / 12).toFixed(3)}%`;
  const yl = `${(wpL.y / 7.6).toFixed(3)}%`;
  const xp = `${(wpP.x / 3.6).toFixed(3)}%`;
  const yp = `${(wpP.y / 9.6).toFixed(3)}%`;

  const isLocked = node.state === "locked";
  const isCurrent = node.state === "current";
  const isCleared = node.state === "cleared";
  const isGate = node.kind === "gate";
  const isTreasure = node.kind === "treasure";

  let relicKind: BadgeKind | null = null;
  let chapterNum: number | null = null;
  if (node.id === "vuong-quoc-mau") {
    relicKind = "drop";
    chapterNum = 1;
  } else if (node.id === "phao-dai-mien-dich") {
    relicKind = "shield";
    chapterNum = 2;
  } else if (node.id === "me-cung-trai-tim") {
    relicKind = "heart";
    chapterNum = 3;
  }

  const clsNames = [
    "node",
    isGate ? "sm" : "",
    isCurrent ? "s-current" : isCleared ? "s-cleared" : "s-locked",
    isPop ? "pop" : "",
    isShake ? "shake" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <ButtonBase
      component="button"
      type="button"
      className={clsNames}
      data-node-id={node.id}
      aria-label={node.ariaLabel}
      aria-disabled={isLocked ? "true" : "false"}
      onPointerDown={onPointerDown}
      onTouchStart={onTouchStart}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      sx={{
        position: "absolute",
        left: { xs: xp, md: xl },
        top: { xs: yp, md: yl },
        width: { xs: isGate ? 50 : 64, md: isGate ? 58 : 74 },
        height: { xs: isGate ? 50 : 64, md: isGate ? 58 : 74 },
        transform: "translate(-50%, -50%)",
        p: 0,
        border: 0,
        background: "none",
        borderRadius: "50%",
        cursor: isLocked ? "not-allowed" : "pointer",
        zIndex: isCurrent ? 5 : 3,
        font: "inherit",
        color: "inherit",
        pointerEvents: "auto",
        touchAction: "manipulation",
        WebkitTapHighlightColor: "transparent",
        outline: "none",
        "&:hover, &:focus-visible": {
          zIndex: 8,
        },
        "&:focus-visible": {
          outline: "none",
        },
        "&:focus-visible .disc": {
          outline: `4px solid ${tokens.primary[600]}`,
          outlineOffset: "5px",
        },
        "@media (hover: hover) and (pointer: fine)": {
          "&:hover .disc": {
            transform: isLocked ? "none" : "translateY(-3px)",
          },
          "&:active .disc": {
            transform: isLocked ? "none" : "translateY(3px)",
          },
        },
        "&:hover .bubble, &:focus-visible .bubble": {
          opacity: 0,
        },
      }}
    >
      {/* ─── Callout bubble for current node ─── */}
      {isCurrent && (
        <Box
          component="span"
          className="bubble"
          aria-hidden="true"
          sx={{
            position: "absolute",
            left: "50%",
            bottom: { xs: "calc(100% + 14px)", md: "calc(100% + 16px)" },
            transform: "translateX(-50%)",
            px: { xs: "13px", md: "15px" },
            pt: { xs: "4px", md: "5px" },
            pb: { xs: "5px", md: "6px" },
            borderRadius: "999px",
            bgcolor: tokens.primary[600],
            color: "#FFFFFF",
            fontFamily: "'Baloo 2', sans-serif",
            fontWeight: 700,
            fontSize: { xs: "15px", md: "17px" },
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            boxShadow: `0 4px 0 ${tokens.primary[800]}`,
            animation: "node-nudge 1.6s ease-in-out infinite",
            transition: "opacity .15s",
            pointerEvents: "none",
            "&::after": {
              content: '""',
              position: "absolute",
              left: "50%",
              top: "100%",
              ml: { xs: "-6px", md: "-7px" },
              borderStyle: "solid",
              borderWidth: { xs: "6px", md: "7px" },
              borderColor: "transparent",
              borderTopColor: tokens.primary[600],
            },
            "@keyframes node-nudge": {
              "0%, 100%": { transform: "translate(-50%, 0)" },
              "50%": { transform: "translate(-50%, -5px)" },
            },
            "@media (prefers-reduced-motion: reduce)": {
              animation: "none !important",
            },
          }}
        >
          Vào chơi
        </Box>
      )}

      {/* ─── Main Disc ─── */}
      <Box
        component="span"
        className="disc"
        sx={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          border: { xs: "4px solid #FFFFFF", md: "5px solid #FFFFFF" },
          bgcolor: isCurrent
            ? tokens.accent[600]
            : isCleared
              ? tokens.premium[300]
              : tokens.neutral[200],
          color: isCurrent ? "#FFFFFF" : isCleared ? tokens.premium[800] : tokens.neutral[600],
          boxShadow: {
            xs: isCurrent
              ? `0 6px 0 ${tokens.accent[800]}, 0 12px 20px -10px rgba(51,48,42,.6)`
              : isCleared
                ? `0 6px 0 ${tokens.premium[600]}, 0 12px 20px -10px rgba(51,48,42,.5)`
                : `0 6px 0 ${tokens.neutral[400]}`,
            md: isCurrent
              ? `0 7px 0 ${tokens.accent[800]}, 0 14px 22px -10px rgba(51,48,42,.6)`
              : isCleared
                ? `0 7px 0 ${tokens.premium[600]}, 0 14px 22px -10px rgba(51,48,42,.5)`
                : `0 7px 0 ${tokens.neutral[400]}`,
          },
          cursor: isLocked ? "not-allowed" : "pointer",
          transition: "transform .15s ease",
          animation: isShake
            ? "node-shake 0.45s ease"
            : isPop
              ? "node-pop 0.7s cubic-bezier(0.3, 1.7, 0.5, 1)"
              : "none",
          "@keyframes node-shake": {
            "20%": { transform: "translateX(-7px)" },
            "40%": { transform: "translateX(7px)" },
            "60%": { transform: "translateX(-4px)" },
            "80%": { transform: "translateX(4px)" },
          },
          "@keyframes node-pop": {
            "0%": { transform: "scale(0.55)" },
            "100%": { transform: "scale(1)" },
          },
          "@media (prefers-reduced-motion: reduce)": {
            animation: "none !important",
            transition: "none !important",
          },
        }}
      >
        {/* Ring: child of disc, inset -4px */}
        {isCurrent && (
          <Box
            component="span"
            className="ring"
            aria-hidden="true"
            sx={{
              position: "absolute",
              inset: "-4px",
              borderRadius: "50%",
              border: `4px solid ${tokens.accent[600]}`,
              animation: "node-ring 1.9s ease-out infinite",
              pointerEvents: "none",
              "@keyframes node-ring": {
                "0%": { transform: "scale(0.92)", opacity: 0.85 },
                "100%": { transform: "scale(1.55)", opacity: 0 },
              },
              "@media (prefers-reduced-motion: reduce)": {
                animation: "none !important",
                display: "none",
              },
            }}
          />
        )}

        {/* Disc Content */}
        {isLocked ? (
          <svg
            className="ic"
            viewBox="0 0 24 24"
            width={isGate ? 24 : 30}
            height={isGate ? 24 : 30}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
        ) : isGate ? (
          <svg
            className="ic"
            viewBox="0 0 24 24"
            width={26}
            height={26}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 21V11a7 7 0 0 1 14 0v10M3 21h18M9 21v-7a3 3 0 0 1 6 0v7" />
          </svg>
        ) : isTreasure ? (
          <svg
            className="ic"
            viewBox="0 0 24 24"
            width={28}
            height={28}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10h18v10H3z" />
            <path d="M3 10c0-4 3-6 9-6s9 2 9 6" />
            <path d="M10 13h4v3h-4z" />
          </svg>
        ) : isCurrent && chapterNum !== null ? (
          <Box
            component="span"
            className="num"
            sx={{
              fontFamily: "'Baloo 2', sans-serif",
              fontWeight: 800,
              fontSize: { xs: "28px", md: "32px" },
              lineHeight: 1,
              mt: "4px",
              color: "#FFFFFF",
            }}
          >
            {chapterNum}
          </Box>
        ) : relicKind ? (
          <svg
            viewBox="-30 -30 60 60"
            width={isGate ? 24 : 30}
            height={isGate ? 24 : 30}
            style={{ display: "block" }}
            aria-hidden="true"
          >
            <path d={BADGE_PATHS[relicKind]} fill="currentColor" />
          </svg>
        ) : null}
      </Box>

      {/* ─── Cleared Checkmark Badge (.badge) ─── */}
      {isCleared && (
        <Box
          component="span"
          className="badge"
          aria-hidden="true"
          sx={{
            position: "absolute",
            right: "-6px",
            top: "-6px",
            width: { xs: 26, md: 28 },
            height: { xs: 26, md: 28 },
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            bgcolor: tokens.success[600],
            color: "#FFFFFF",
            border: "3px solid #FFFFFF",
            pointerEvents: "none",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width={15}
            height={15}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12.5l5 4.5 9-10" />
          </svg>
        </Box>
      )}

      {/* ─── Nameplate underneath (.plate) ─── */}
      <Box
        component="span"
        className="plate"
        aria-hidden="true"
        sx={{
          position: "absolute",
          left: "50%",
          top: { xs: "calc(100% + 12px)", md: "calc(100% + 14px)" },
          transform: "translateX(-50%)",
          px: { xs: "10px", md: "12px" },
          pt: { xs: "3px", md: "4px" },
          pb: { xs: "5px", md: "6px" },
          borderRadius: { xs: "10px", md: "12px" },
          bgcolor: "#FFFFFF",
          textAlign: "center",
          whiteSpace: "nowrap",
          lineHeight: 1.15,
          boxShadow: "0 3px 0 rgba(51,48,42,.14)",
          pointerEvents: "none",
        }}
      >
        <Box
          component="b"
          sx={{
            display: "block",
            fontFamily: "'Baloo 2', sans-serif",
            fontWeight: 700,
            fontSize: { xs: "15px", md: "16px" },
            lineHeight: 1.2,
            color: isLocked ? tokens.neutral[600] : tokens.neutral[900],
          }}
        >
          {node.plate}
        </Box>
        {node.plateSub && (
          <Box
            component="small"
            sx={{
              display: "block",
              fontSize: { xs: "11.5px", md: "12px" },
              color: tokens.neutral[600],
            }}
          >
            {node.plateSub}
          </Box>
        )}
      </Box>
    </ButtonBase>
  );
}
