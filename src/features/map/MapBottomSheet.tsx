"use client";

import { useCallback, useEffect, useRef } from "react";
import { Box, ButtonBase } from "@mui/material";
import { tokens } from "@/styles/color";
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
  const actionBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Focus restore helper to return focus to the triggering node button
  const restoreFocus = useCallback(() => {
    if (node?.id) {
      const nodeEl = document.querySelector<HTMLElement>(`[data-node-id="${node.id}"]`);
      nodeEl?.focus();
    }
  }, [node]);

  const handleClose = useCallback(() => {
    restoreFocus();
    onClose();
  }, [onClose, restoreFocus]);

  // Focus into sheet on open: action button if available, else close button
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      if (actionBtnRef.current) {
        actionBtnRef.current.focus();
      } else if (closeBtnRef.current) {
        closeBtnRef.current.focus();
      }
    }, 10);
    return () => clearTimeout(timer);
  }, [open, node]);

  // Trap focus and handle Escape
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      } else if (e.key === "Tab") {
        const focusable = [actionBtnRef.current, closeBtnRef.current].filter(
          Boolean,
        ) as HTMLElement[];
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, handleClose]);

  if (!open || !node) return null;

  const imgSrc = CHAPTER_IMAGES[node.id];
  const isLocked = node.state === "locked";
  const isCleared = node.state === "cleared";
  const isCurrent = node.state === "current";

  const statusColor = isCleared
    ? tokens.success[600]
    : isCurrent
      ? tokens.accent[600]
      : tokens.neutral[600];

  return (
    <>
      {/* ─── Backdrop ─── */}
      <Box
        className="sheet-backdrop"
        onClick={handleClose}
        sx={{
          position: "fixed",
          inset: 0,
          bgcolor: "rgba(33, 31, 27, 0.55)",
          backdropFilter: "blur(2px)",
          zIndex: 1290,
          animation: "backdrop-fade 0.2s ease",
          "@keyframes backdrop-fade": {
            from: { opacity: 0 },
            to: { opacity: 1 },
          },
        }}
      />

      {/* ─── Bottom Sheet (.sheet) ─── */}
      <Box
        role="dialog"
        aria-modal="true"
        aria-label={node.title}
        className="sheet"
        sx={{
          position: "fixed",
          bottom: "16px",
          left: "16px",
          right: "16px",
          maxWidth: 500,
          mx: "auto",
          zIndex: 1300,
          display: "flex",
          gap: "12px",
          p: "10px",
          bgcolor: "#FFFFFF",
          borderRadius: "20px",
          boxShadow: "0 18px 40px -12px rgba(33,31,27,.55), 0 0 0 1px rgba(33,31,27,.06)",
          animation: "sheet-slide 0.25s cubic-bezier(.2,1.25,.4,1)",
          "@keyframes sheet-slide": {
            from: { transform: "translateY(10px) scale(0.96)", opacity: 0 },
            to: { transform: "none", opacity: 1 },
          },
          "@media (prefers-reduced-motion: reduce)": {
            animation: "none !important",
          },
        }}
      >
        {/* Left Thumbnail (92x92, r=14) */}
        {imgSrc ? (
          <Box
            component="img"
            className={`sheet-img ${isLocked ? "locked" : ""}`}
            src={imgSrc}
            alt=""
            sx={{
              width: 92,
              height: 92,
              flex: "none",
              borderRadius: "14px",
              objectFit: "cover",
              display: "block",
              filter: isLocked ? "grayscale(1) contrast(.92)" : "none",
            }}
          />
        ) : node.kind === "gate" ? (
          <Box
            className="sheet-art"
            aria-hidden="true"
            sx={{
              width: 92,
              height: 92,
              flex: "none",
              borderRadius: "14px",
              display: "grid",
              placeItems: "center",
              bgcolor: tokens.primary[600],
              color: tokens.premium[300],
            }}
          >
            <svg
              className="ic"
              viewBox="0 0 24 24"
              width={40}
              height={40}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 21V11a7 7 0 0 1 14 0v10M3 21h18M9 21v-7a3 3 0 0 1 6 0v7" />
            </svg>
          </Box>
        ) : (
          <Box
            className="sheet-art"
            aria-hidden="true"
            sx={{
              width: 92,
              height: 92,
              flex: "none",
              borderRadius: "14px",
              display: "grid",
              placeItems: "center",
              bgcolor: tokens.primary[600],
              color: tokens.premium[300],
            }}
          >
            <svg
              className="ic"
              viewBox="0 0 24 24"
              width={40}
              height={40}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 10h18v10H3z" />
              <path d="M3 10c0-4 3-6 9-6s9 2 9 6" />
              <path d="M10 13h4v3h-4z" />
            </svg>
          </Box>
        )}

        {/* Body */}
        <Box className="sheet-body" sx={{ flex: 1, minWidth: 0, pr: "30px" }}>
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
              fontSize: "19px",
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
              fontSize: "13px",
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
              fontSize: "13px",
              fontWeight: 700,
              mt: "6px",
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
              fontSize: "12.5px",
              color: tokens.neutral[700],
              mt: "2px",
            }}
          >
            {node.hint}
          </Box>

          {node.actionLabel && (
            <ButtonBase
              component="button"
              type="button"
              className="btn go"
              ref={actionBtnRef}
              onClick={onAction}
              sx={{
                mt: "10px",
                width: "100%",
                minHeight: 46,
                px: "18px",
                borderRadius: "14px",
                border: `2px solid ${tokens.primary[600]}`,
                bgcolor: tokens.primary[600],
                color: "#FFFFFF",
                fontFamily: "'Be Vietnam Pro', sans-serif",
                fontWeight: 700,
                fontSize: "15px",
                cursor: "pointer",
                boxShadow: `0 4px 0 ${tokens.primary[800]}`,
                "&:active": {
                  transform: "translateY(2px)",
                  boxShadow: `0 2px 0 ${tokens.primary[800]}`,
                },
                "&:focus-visible": {
                  outline: `3px solid ${tokens.primary[600]}`,
                  outlineOffset: "3px",
                },
              }}
            >
              {node.actionLabel}
            </ButtonBase>
          )}
        </Box>

        {/* Close Button (44x44, top-right) */}
        <ButtonBase
          component="button"
          type="button"
          className="close"
          ref={closeBtnRef}
          aria-label="Đóng"
          onClick={handleClose}
          sx={{
            position: "absolute",
            top: "4px",
            right: "4px",
            width: 44,
            height: 44,
            border: 0,
            bgcolor: "transparent",
            borderRadius: "12px",
            color: tokens.neutral[700],
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            "&:hover": {
              bgcolor: tokens.neutral[100],
            },
            "&:focus-visible": {
              outline: `3px solid ${tokens.primary[600]}`,
              outlineOffset: "2px",
            },
          }}
        >
          <svg
            className="ic"
            viewBox="0 0 24 24"
            width={20}
            height={20}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </ButtonBase>
      </Box>
    </>
  );
}
