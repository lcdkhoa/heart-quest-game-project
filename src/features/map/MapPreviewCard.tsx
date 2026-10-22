"use client";

import { Box } from "@mui/material";
import { tokens } from "@/styles/color";
import type { MapNode } from "./mapModel";

export interface MapPreviewCardProps {
  node: MapNode;
  visible: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const NODE_IMAGES: Record<string, string> = {
  "vuong-quoc-mau": "/images/chapter1.jpg",
  "phao-dai-mien-dich": "/images/chapter2.jpg",
  "me-cung-trai-tim": "/images/chapter3.jpg",
  gate: "/images/cua-ai.webp",
  treasure: "/images/kho-bau.webp",
};

export default function MapPreviewCard({
  node,
  visible,
  onMouseEnter,
  onMouseLeave,
}: MapPreviewCardProps) {
  const isDown = node.id === "me-cung-trai-tim" || node.kind === "gate" || node.kind === "treasure";
  const isRight = node.kind === "treasure";

  const imgSrc = NODE_IMAGES[node.id];
  const isLocked = node.state === "locked";
  const isCleared = node.state === "cleared";
  const isCurrent = node.state === "current";

  const statusColor = isCleared
    ? tokens.success[600]
    : isCurrent
      ? tokens.accent[600]
      : tokens.neutral[600];

  const clsNames = ["card", isDown ? "down" : "", isRight ? "right" : "", isLocked ? "locked" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <Box
      className={clsNames}
      aria-hidden={!visible}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      sx={{
        display: { xs: "none", md: "block" },
        position: "absolute",
        width: 268,
        borderRadius: "18px",
        overflow: "hidden",
        textAlign: "left",
        bgcolor: "#FFFFFF",
        boxShadow: "0 20px 44px -14px rgba(33,31,27,.5), 0 0 0 1px rgba(33,31,27,.06)",
        zIndex: 10,
        pointerEvents: visible ? "auto" : "none",
        opacity: visible ? 1 : 0,
        visibility: visible ? "visible" : "hidden",
        transition: "opacity .16s ease, transform .16s ease, visibility .16s",
        ...(isDown
          ? {
              top: "calc(100% + 66px)",
              bottom: "auto",
            }
          : {
              bottom: "calc(100% + 20px)",
              top: "auto",
            }),
        ...(isRight
          ? {
              right: "-18px",
              left: "auto",
              transform: visible ? "translate(0, 0)" : "translate(0, 8px)",
            }
          : {
              left: "50%",
              transform: visible ? "translate(-50%, 0)" : "translate(-50%, 8px)",
            }),
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none !important",
        },
      }}
    >
      {/* ─── 16:9 Node Image ─── */}
      {imgSrc ? (
        <Box
          component="img"
          src={imgSrc}
          alt=""
          sx={{
            display: "block",
            width: "100%",
            aspectRatio: "16 / 9",
            objectFit: "cover",
            filter: isLocked ? "grayscale(1) contrast(.92)" : "none",
          }}
        />
      ) : null}

      {/* ─── Card Body (.card-body) ─── */}
      <Box className="card-body" sx={{ display: "block", p: "12px 16px 14px" }}>
        <Box
          component="span"
          className="k"
          sx={{
            display: "block",
            fontSize: "12px",
            fontWeight: 600,
            color: tokens.neutral[600],
          }}
        >
          {node.kicker}
        </Box>
        <Box
          component="span"
          className="t"
          sx={{
            display: "block",
            fontFamily: "'Baloo 2', sans-serif",
            fontWeight: 700,
            fontSize: "21px",
            lineHeight: 1.15,
            color: tokens.neutral[900],
            mt: "2px",
          }}
        >
          {node.title}
        </Box>
        <Box
          component="span"
          className="l"
          sx={{
            display: "block",
            fontSize: "14px",
            color: tokens.neutral[700],
            mt: "2px",
          }}
        >
          {node.label}
        </Box>
        <Box
          component="span"
          className={`st st-${node.state}`}
          sx={{
            display: "block",
            fontSize: "14px",
            fontWeight: 700,
            mt: "10px",
            color: statusColor,
          }}
        >
          {node.status}
        </Box>
        <Box
          component="span"
          className="h"
          sx={{
            display: "block",
            fontSize: "13px",
            color: tokens.neutral[700],
            mt: "2px",
          }}
        >
          {node.hint}
        </Box>
      </Box>
    </Box>
  );
}
