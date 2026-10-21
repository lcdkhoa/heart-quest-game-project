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

const CHAPTER_IMAGES: Record<string, string> = {
  "vuong-quoc-mau": "/images/chapter1.jpg",
  "phao-dai-mien-dich": "/images/chapter2.jpg",
  "me-cung-trai-tim": "/images/chapter3.jpg",
};

export default function MapPreviewCard({
  node,
  visible,
  onMouseEnter,
  onMouseLeave,
}: MapPreviewCardProps) {
  const isDown = node.id === "me-cung-trai-tim" || node.kind === "gate" || node.kind === "treasure";
  const isRight = node.kind === "treasure";

  const imgSrc = CHAPTER_IMAGES[node.id];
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
      {/* ─── Chapter 16:9 Image or Gate/Treasure Card-Art ─── */}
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
      ) : node.kind === "gate" ? (
        <Box
          className="card-art"
          sx={{
            display: "grid",
            placeItems: "center",
            height: 110,
            bgcolor: tokens.primary[600],
            color: tokens.premium[300],
          }}
        >
          <svg
            className="ic"
            viewBox="0 0 24 24"
            width={46}
            height={46}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 21V11a7 7 0 0 1 14 0v10M3 21h18M9 21v-7a3 3 0 0 1 6 0v7" />
          </svg>
        </Box>
      ) : (
        <Box
          className="card-art"
          sx={{
            display: "grid",
            placeItems: "center",
            height: 110,
            bgcolor: tokens.primary[600],
            color: tokens.premium[300],
          }}
        >
          <svg
            className="ic"
            viewBox="0 0 24 24"
            width={46}
            height={46}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10h18v10H3z" />
            <path d="M3 10c0-4 3-6 9-6s9 2 9 6" />
            <path d="M10 13h4v3h-4z" />
          </svg>
        </Box>
      )}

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
