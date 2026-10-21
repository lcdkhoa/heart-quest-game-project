"use client";

import { Box, Typography } from "@mui/material";
import Image from "next/image";
import { BADGE_COLORS } from "@/features/certificate/badges";
import { buildWaypoints } from "./layout";
import type { MapNode } from "./mapModel";

export interface MapPreviewCardProps {
  node: MapNode;
  visible: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const LANDSCAPE_WPS = buildWaypoints("landscape");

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
  if (!visible) {
    return <Box className="map-preview-card" sx={{ display: "none" }} aria-hidden="true" />;
  }

  const wp = LANDSCAPE_WPS[node.waypoint] ?? { x: 600, y: 380 };

  // Determine vertical placement
  const isBottomHalf = wp.y > 380;
  // Determine horizontal alignment
  const isRightSide = wp.x > 850;
  const isLeftSide = wp.x < 350;

  const imgSrc = CHAPTER_IMAGES[node.id];
  const isLocked = node.state === "locked";
  const isCleared = node.state === "cleared";

  return (
    <Box
      className="map-preview-card"
      aria-hidden="true"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      sx={{
        position: "absolute",
        ...(isBottomHalf ? { bottom: "calc(100% + 20px)" } : { top: "calc(100% + 20px)" }),
        ...(isRightSide
          ? { right: -20, left: "auto", transform: "none" }
          : isLeftSide
            ? { left: -20, right: "auto", transform: "none" }
            : { left: "50%", transform: "translateX(-50%)" }),
        width: 290,
        borderRadius: 3,
        overflow: "hidden",
        backgroundColor: "background.paper",
        border: "1px solid",
        borderColor: isLocked ? "divider" : isCleared ? "success.light" : "primary.light",
        boxShadow: "0 16px 36px -8px rgba(31, 36, 31, 0.22)",
        zIndex: 10,
        pointerEvents: "auto",
        transition: "opacity 0.2s ease, transform 0.2s ease",
        animation: "card-fade-in 0.2s ease",
        "@keyframes card-fade-in": {
          from: {
            opacity: 0,
            transform: isBottomHalf ? "translate(0, 8px)" : "translate(0, -8px)",
          },
          to: { opacity: 1, transform: isRightSide || isLeftSide ? "none" : "translateX(-50%)" },
        },
      }}
    >
      {/* Header Art / Image */}
      {imgSrc ? (
        <Box sx={{ position: "relative", width: "100%", height: 120 }}>
          <Image src={imgSrc} alt="" fill sizes="290px" style={{ objectFit: "cover" }} />
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 60%)",
            }}
          />
        </Box>
      ) : node.kind === "gate" ? (
        <Box
          sx={{
            height: 80,
            backgroundColor: "var(--lh-pine-bg)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="40"
            height="40"
            fill="none"
            stroke={BADGE_COLORS.shield}
            strokeWidth="2"
          >
            <path d="M4 21V9a8 8 0 0 1 16 0v12" />
            <path d="M9 21v-6a3 3 0 0 1 6 0v6" />
          </svg>
        </Box>
      ) : (
        <Box
          sx={{
            height: 80,
            backgroundColor: "var(--lh-amber-bg)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="40"
            height="40"
            fill="none"
            stroke={BADGE_COLORS.heart}
            strokeWidth="2"
          >
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M2 11h20" />
            <path d="M12 7v8" />
          </svg>
        </Box>
      )}

      {/* Card Content */}
      <Box sx={{ p: 2 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: "secondary.main",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            fontSize: "0.72rem",
            display: "block",
          }}
        >
          {node.kicker}
        </Typography>

        <Typography
          variant="h6"
          sx={{
            fontFamily: "'Baloo 2', sans-serif",
            fontWeight: 800,
            fontSize: "1.15rem",
            lineHeight: 1.25,
            color: "text.primary",
            mt: 0.25,
          }}
        >
          {node.title}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            fontSize: "0.82rem",
            lineHeight: 1.35,
            mt: 0.5,
          }}
        >
          {node.label}
        </Typography>

        {/* Divider & Status / Hint */}
        <Box
          sx={{
            mt: 1.5,
            pt: 1.25,
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.82rem",
              fontWeight: 700,
              color: isLocked ? "text.disabled" : isCleared ? "success.main" : "primary.main",
            }}
          >
            {node.status}
          </Typography>

          <Typography
            sx={{
              fontSize: "0.75rem",
              color: "text.secondary",
              mt: 0.25,
            }}
          >
            {node.hint}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
