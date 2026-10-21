"use client";

import { useEffect, useRef } from "react";
import { Box, Button, IconButton, Typography } from "@mui/material";
import Image from "next/image";
import { BADGE_COLORS } from "@/features/certificate/badges";
import type { MapNode } from "./mapModel";

export interface MapBottomSheetProps {
  node: MapNode | null;
  open: boolean;
  onClose: () => void;
  onAction?: () => void;
}

const CHAPTER_IMAGES: Record<string, string> = {
  "vuong-quoc-mau": "/images/chapter1.jpg",
  "phao-dai-mien-dich": "/images/chapter2.jpg",
  "me-cung-trai-tim": "/images/chapter3.jpg",
};

export default function MapBottomSheet({ node, open, onClose, onAction }: MapBottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || !node) return null;

  const imgSrc = CHAPTER_IMAGES[node.id];
  const isLocked = node.state === "locked";
  const isCleared = node.state === "cleared";

  return (
    <>
      {/* ─── Backdrop ─── */}
      <Box
        onClick={onClose}
        sx={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(33, 31, 27, 0.55)",
          backdropFilter: "blur(2px)",
          zIndex: 1290,
          animation: "backdrop-fade 0.2s ease",
          "@keyframes backdrop-fade": {
            from: { opacity: 0 },
            to: { opacity: 1 },
          },
        }}
      />

      {/* ─── Bottom Sheet ─── */}
      <Box
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          maxHeight: "85vh",
          overflowY: "auto",
          backgroundColor: "background.paper",
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          boxShadow: "0 -8px 32px rgba(0,0,0,0.25)",
          zIndex: 1300,
          p: { xs: 2.5, sm: 3 },
          pb: "calc(16px + env(safe-area-inset-bottom, 16px))",
          maxWidth: 600,
          mx: "auto",
          animation: "sheet-slide-up 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          "@keyframes sheet-slide-up": {
            from: { transform: "translateY(100%)" },
            to: { transform: "translateY(0)" },
          },
        }}
      >
        {/* Drag handle pill */}
        <Box
          sx={{
            width: 40,
            height: 4,
            borderRadius: 2,
            backgroundColor: "divider",
            mx: "auto",
            mb: 2,
          }}
        />

        {/* Content Layout */}
        <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
          {/* Thumbnail / Art */}
          {imgSrc ? (
            <Box
              sx={{
                position: "relative",
                width: 90,
                height: 90,
                borderRadius: 2.5,
                overflow: "hidden",
                flexShrink: 0,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Image src={imgSrc} alt="" fill sizes="90px" style={{ objectFit: "cover" }} />
            </Box>
          ) : (
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: 2.5,
                backgroundColor: node.kind === "gate" ? "var(--lh-pine-bg)" : "var(--lh-amber-bg)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              {node.kind === "gate" ? (
                <svg
                  viewBox="0 0 24 24"
                  width="36"
                  height="36"
                  fill="none"
                  stroke={BADGE_COLORS.shield}
                  strokeWidth="2"
                >
                  <path d="M4 21V9a8 8 0 0 1 16 0v12" />
                  <path d="M9 21v-6a3 3 0 0 1 6 0v6" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  width="36"
                  height="36"
                  fill="none"
                  stroke={BADGE_COLORS.heart}
                  strokeWidth="2"
                >
                  <rect x="2" y="7" width="20" height="14" rx="2" />
                  <path d="M2 11h20" />
                  <path d="M12 7v8" />
                </svg>
              )}
            </Box>
          )}

          {/* Details */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  color: "secondary.main",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  fontSize: "0.75rem",
                }}
              >
                {node.kicker}
              </Typography>

              <IconButton
                onClick={onClose}
                aria-label="Đóng bảng"
                size="small"
                sx={{
                  color: "text.secondary",
                  p: 0.5,
                  mt: -1,
                  mr: -1,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </IconButton>
            </Box>

            <Typography
              id="sheet-title"
              variant="h6"
              sx={{
                fontFamily: "'Baloo 2', sans-serif",
                fontWeight: 800,
                fontSize: "1.25rem",
                lineHeight: 1.2,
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
                fontSize: "0.85rem",
                lineHeight: 1.35,
                mt: 0.5,
              }}
            >
              {node.label}
            </Typography>
          </Box>
        </Box>

        {/* Status / Hint Box */}
        <Box
          sx={{
            mt: 2,
            p: 1.5,
            borderRadius: 2,
            backgroundColor: "background.default",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.88rem",
              fontWeight: 700,
              color: isLocked ? "text.disabled" : isCleared ? "success.main" : "primary.main",
            }}
          >
            {node.status}
          </Typography>
          <Typography
            sx={{
              fontSize: "0.8rem",
              color: "text.secondary",
              mt: 0.25,
            }}
          >
            {node.hint}
          </Typography>
        </Box>

        {/* Action Controls */}
        <Box sx={{ mt: 2.5, display: "flex", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{
              flex: node.actionLabel ? "0 0 90px" : "1 1 auto",
              minHeight: 44,
              borderRadius: 2,
              fontWeight: 700,
            }}
          >
            Đóng
          </Button>

          {node.actionLabel && (
            <Button
              variant="contained"
              onClick={onAction}
              autoFocus
              sx={{
                flex: 1,
                minHeight: 44,
                borderRadius: 2,
                fontWeight: 700,
                fontSize: "1rem",
                fontFamily: "'Baloo 2', sans-serif",
              }}
            >
              {node.actionLabel}
            </Button>
          )}
        </Box>
      </Box>
    </>
  );
}
