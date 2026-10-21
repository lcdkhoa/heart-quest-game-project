"use client";

import { Box, ButtonBase, Typography } from "@mui/material";
import { BADGE_COLORS, BADGE_PATHS } from "@/features/certificate/badges";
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

  const discSize = isGate ? 56 : 68;

  // Icon geometry
  let relicKind: "drop" | "shield" | "heart" | null = null;
  if (node.id === "vuong-quoc-mau") relicKind = "drop";
  else if (node.id === "phao-dai-mien-dich") relicKind = "shield";
  else if (node.id === "me-cung-trai-tim") relicKind = "heart";

  return (
    <ButtonBase
      component="button"
      type="button"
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
        transform: "translate(-50%, -50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 44,
        minHeight: 44,
        p: 0.5,
        borderRadius: "50%",
        cursor: isLocked ? "default" : "pointer",
        outline: "none",
        zIndex: isCurrent ? 5 : 3,
        pointerEvents: "auto",
        touchAction: "manipulation",
        "&:focus-visible": {
          outline: "3px solid",
          outlineColor: "primary.main",
          outlineOffset: "4px",
        },
        "@media (hover: hover) and (pointer: fine)": {
          "&:hover .disc": {
            transform: isLocked ? "none" : "scale(1.08)",
            boxShadow: isLocked ? "none" : 4,
          },
        },
      }}
    >
      {/* ─── Glowing ring for current node ─── */}
      {isCurrent && (
        <Box
          component="span"
          className="ring"
          aria-hidden="true"
          sx={{
            position: "absolute",
            width: discSize + 12,
            height: discSize + 12,
            borderRadius: "50%",
            border: "3px solid",
            borderColor: "secondary.main",
            animation: "node-ring 1.9s ease-out infinite",
            pointerEvents: "none",
            "@keyframes node-ring": {
              "0%": { transform: "scale(0.85)", opacity: 0.85 },
              "100%": { transform: "scale(1.45)", opacity: 0 },
            },
            "@media (prefers-reduced-motion: reduce)": {
              animation: "none",
              display: "none",
            },
          }}
        />
      )}

      {/* ─── Callout bubble for current node ─── */}
      {isCurrent && (
        <Box
          component="span"
          className="bubble"
          aria-hidden="true"
          sx={{
            position: "absolute",
            bottom: "calc(100% + 14px)",
            left: "50%",
            transform: "translateX(-50%)",
            px: 1.5,
            py: 0.5,
            borderRadius: 999,
            backgroundColor: "primary.main",
            color: "primary.contrastText",
            fontFamily: "'Baloo 2', sans-serif",
            fontWeight: 800,
            fontSize: "0.95rem",
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            boxShadow: "0 3px 0 #113828",
            animation: "node-nudge 1.6s ease-in-out infinite",
            pointerEvents: "none",
            "@keyframes node-nudge": {
              "0%, 100%": { transform: "translate(-50%, 0)" },
              "50%": { transform: "translate(-50%, -5px)" },
            },
            "@media (prefers-reduced-motion: reduce)": {
              animation: "none",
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
          width: discSize,
          height: discSize,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          backgroundColor: isLocked ? "#E7E1D6" : isCleared ? "background.paper" : "#FFFFFF",
          color: isLocked ? "text.disabled" : "text.primary",
          border: isCurrent ? "4px solid" : isCleared ? "3px solid" : "2px solid",
          borderColor: isCurrent ? "secondary.main" : isCleared ? "primary.main" : "divider",
          boxShadow: isCurrent ? 3 : 1,
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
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
          },
        }}
      >
        {/* Disc Content: Lock / Badges / Gate / Treasure */}
        {isLocked ? (
          <svg
            viewBox="0 0 24 24"
            width={isGate ? 20 : 24}
            height={isGate ? 20 : 24}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        ) : isGate ? (
          <svg
            viewBox="0 0 24 24"
            width="26"
            height="26"
            fill="none"
            stroke={isCleared ? BADGE_COLORS.shield : "var(--lh-pine-ink)"}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 21V9a8 8 0 0 1 16 0v12" />
            <path d="M9 21v-6a3 3 0 0 1 6 0v6" />
          </svg>
        ) : isTreasure ? (
          <svg
            viewBox="0 0 24 24"
            width="28"
            height="28"
            fill="none"
            stroke={isCleared ? BADGE_COLORS.heart : "var(--lh-amber)"}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M2 11h20" />
            <path d="M12 7v8" />
          </svg>
        ) : relicKind ? (
          <svg
            viewBox="-30 -30 60 60"
            width={discSize * 0.55}
            height={discSize * 0.55}
            style={{ display: "block" }}
            aria-hidden="true"
          >
            <path
              d={BADGE_PATHS[relicKind]}
              fill={isCleared ? BADGE_COLORS[relicKind] : "var(--lh-pine-ink)"}
            />
          </svg>
        ) : null}

        {/* ─── Cleared Checkmark Badge ─── */}
        {isCleared && (
          <Box
            component="span"
            className="tick-badge"
            aria-hidden="true"
            sx={{
              position: "absolute",
              top: -4,
              right: -4,
              width: 20,
              height: 20,
              borderRadius: "50%",
              backgroundColor: "success.main",
              color: "#FFFFFF",
              display: "grid",
              placeItems: "center",
              fontSize: "0.75rem",
              fontWeight: 900,
              boxShadow: 1,
            }}
          >
            ✓
          </Box>
        )}
      </Box>

      {/* ─── Nameplate underneath ─── */}
      <Box
        component="span"
        className="plate-box"
        sx={{
          mt: 0.75,
          px: 1.25,
          py: 0.25,
          borderRadius: 1.5,
          backgroundColor: "rgba(255, 255, 255, 0.94)",
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          textAlign: "center",
          maxWidth: 130,
          pointerEvents: "none",
        }}
      >
        <Typography
          component="span"
          className="plate"
          sx={{
            display: "block",
            fontSize: "0.8rem",
            fontWeight: 800,
            lineHeight: 1.2,
            color: isLocked ? "text.disabled" : "text.primary",
            whiteSpace: "normal",
            wordBreak: "break-word",
          }}
        >
          {node.plate}
        </Typography>
        {node.plateSub && (
          <Typography
            component="span"
            className="plate-sub"
            sx={{
              display: "block",
              fontSize: "0.7rem",
              fontWeight: 600,
              color: "text.secondary",
              lineHeight: 1.1,
            }}
          >
            {node.plateSub}
          </Typography>
        )}
      </Box>
    </ButtonBase>
  );
}
