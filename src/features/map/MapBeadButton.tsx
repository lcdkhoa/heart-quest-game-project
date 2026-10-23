"use client";

import { Box, ButtonBase } from "@mui/material";
import CheckIcon from "@/components/icons/CheckIcon";
import { tokens } from "@/styles/color";
import { mapPalette } from "@/styles/mapPalette";
import type { MapBead } from "./mapModel";

export interface MapBeadButtonProps {
  bead: MapBead;
  isShake?: boolean;
  onClick?: () => void;
}

/**
 * A level stop on the vessel route. The button is a 44px hit area around the
 * small visual bead; hover / keyboard focus shows a one-line tooltip chip.
 */
export default function MapBeadButton({ bead, isShake = false, onClick }: MapBeadButtonProps) {
  const isLocked = bead.state === "locked";
  const isPassed = bead.state === "passed";
  const isReady = bead.state === "ready";

  const clsNames = ["bead", isPassed ? "lit" : "", isReady ? "ready" : "", isShake ? "shake" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <ButtonBase
      component="button"
      type="button"
      className={clsNames}
      data-bead-id={bead.id}
      aria-label={bead.ariaLabel}
      aria-disabled={isLocked ? "true" : "false"}
      onClick={onClick}
      sx={{
        position: "relative",
        width: 44,
        height: 44,
        p: 0,
        border: 0,
        background: "none",
        borderRadius: "50%",
        cursor: isLocked ? "not-allowed" : "pointer",
        pointerEvents: "auto",
        touchAction: "manipulation",
        WebkitTapHighlightColor: "transparent",
        outline: "none",
        "&:focus-visible .dot": {
          outline: `3px solid ${tokens.primary[600]}`,
          outlineOffset: "3px",
        },
        "&:hover .tip, &:focus-visible .tip": {
          opacity: 1,
          transform: "translate(-50%, 0)",
        },
        "@media (hover: hover) and (pointer: fine)": {
          "&:hover .dot": {
            transform: isLocked ? "none" : "scale(1.25)",
          },
        },
      }}
    >
      <Box
        component="span"
        className="dot"
        aria-hidden="true"
        sx={{
          position: "relative",
          display: "block",
          width: { xs: 18, md: 20 },
          height: { xs: 18, md: 20 },
          borderRadius: "50%",
          backgroundColor: tokens.neutral[0], // #FFFFFF
          border: "3px solid",
          borderColor: isPassed || isReady ? tokens.accent[600] : tokens.neutral[300],
          boxShadow: `0 3px 0 ${mapPalette.shadow.bead}`,
          transition: "border-color 0.3s ease, transform .15s ease",
          animation: isShake
            ? "bead-shake 0.45s ease"
            : isReady
              ? "bead-pulse 1.6s ease-in-out infinite"
              : "none",
          "@keyframes bead-shake": {
            "20%": { transform: "translateX(-5px)" },
            "40%": { transform: "translateX(5px)" },
            "60%": { transform: "translateX(-3px)" },
            "80%": { transform: "translateX(3px)" },
          },
          "@keyframes bead-pulse": {
            "0%, 100%": { boxShadow: `0 3px 0 ${mapPalette.shadow.bead}, 0 0 0 0 transparent` },
            "50%": {
              boxShadow: `0 3px 0 ${mapPalette.shadow.bead}, 0 0 0 6px ${tokens.accent[200]}`,
            },
          },
          "@media (prefers-reduced-motion: reduce)": {
            animation: "none !important",
            transition: "none !important",
          },
          "&::after": isPassed
            ? {
                content: '""',
                position: "absolute",
                inset: "3px",
                borderRadius: "50%",
                backgroundColor: tokens.accent[600], // #B93E22
              }
            : undefined,
        }}
      />

      {/* Tooltip chip: title + status */}
      <Box
        component="span"
        className="tip"
        aria-hidden="true"
        sx={{
          position: "absolute",
          left: "50%",
          bottom: "calc(100% + 2px)",
          transform: "translate(-50%, 4px)",
          opacity: 0,
          transition: "opacity .15s ease, transform .15s ease",
          pointerEvents: "none",
          px: "10px",
          py: "5px",
          borderRadius: "10px",
          bgcolor: tokens.neutral[0],
          border: `2px solid ${isLocked ? tokens.neutral[300] : tokens.accent[600]}`,
          boxShadow: `0 3px 0 ${mapPalette.shadow.bead}`,
          textAlign: "center",
          whiteSpace: "nowrap",
          lineHeight: 1.25,
          zIndex: 1,
          "@media (prefers-reduced-motion: reduce)": {
            transition: "none",
          },
        }}
      >
        <Box
          component="span"
          sx={{
            display: "block",
            fontFamily: "'Baloo 2', sans-serif",
            fontWeight: 700,
            fontSize: "14px",
            color: tokens.neutral[900],
          }}
        >
          {bead.title}
        </Box>
        <Box
          component="span"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            fontSize: "12px",
            fontWeight: 600,
            color: isPassed
              ? tokens.success[700]
              : isReady
                ? tokens.accent[700]
                : tokens.neutral[500],
          }}
        >
          {bead.done ? <CheckIcon size={13} /> : null}
          {bead.status}
        </Box>
      </Box>
    </ButtonBase>
  );
}
