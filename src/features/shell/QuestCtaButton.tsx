"use client";

import { Button, type ButtonProps } from "@mui/material";
import { forwardRef } from "react";
import SparkleIcon from "@/components/icons/SparkleIcon";

export interface QuestCtaButtonProps extends Omit<ButtonProps, "variant" | "color"> {
  compact?: boolean;
  fullWidthOnMobile?: boolean;
  children: React.ReactNode;
}

/**
 * QuestCtaButton — unified red 3D CTA button for quests and story video (plan §2.3).
 *
 * Adheres strictly to plan tokens:
 * - minHeight 52 (compact: 44 on xs, 52 on sm+)
 * - px 3 (compact: 2 on xs, 3 on sm+)
 * - font display 800 1.05rem (compact: 0.85rem on xs, 1.05rem on sm+)
 * - background var(--lh-blood-red), color var(--lh-on-media)
 * - 3D shadow 0 6px 0 var(--lh-blood-shadow), translateY(-3px)
 * - hover -1px / 0 4px 0; active 2px / 0 1px 0
 * - reduced-motion: transition & transform disabled
 * - SparkleIcon (decorative, aria-hidden by default)
 * - focus: disableFocusRipple, outline 3px solid var(--lh-relic-gold), outlineOffset 2px on :focus-visible
 */
export const QuestCtaButton = forwardRef<HTMLButtonElement, QuestCtaButtonProps>(
  function QuestCtaButton(
    { compact = false, fullWidthOnMobile = false, children, sx, disabled, ...rest },
    ref,
  ) {
    return (
      <Button
        ref={ref}
        disableFocusRipple
        disabled={disabled}
        sx={[
          {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            whiteSpace: "nowrap",
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            borderRadius: "12px",
            backgroundColor: "var(--lh-blood-red)",
            color: "var(--lh-on-media)",
            boxShadow: "0 6px 0 var(--lh-blood-shadow)",
            transform: "translateY(-3px)",
            minHeight: compact ? { xs: 44, sm: 52 } : 52,
            fontSize: compact ? { xs: "0.85rem", sm: "1.05rem" } : "1.05rem",
            px: compact ? { xs: 2, sm: 3 } : 3,
            letterSpacing: compact ? { xs: 0, sm: "0.02em" } : "0.02em",
            width: fullWidthOnMobile ? { xs: "100%", sm: "auto" } : "auto",
            transition: "transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease",
            "&:hover": {
              backgroundColor: "var(--lh-blood-red)",
              transform: "translateY(-1px)",
              boxShadow: "0 4px 0 var(--lh-blood-shadow)",
            },
            "&:active": {
              backgroundColor: "var(--lh-blood-red)",
              transform: "translateY(2px)",
              boxShadow: "0 1px 0 var(--lh-blood-shadow)",
            },
            "&:focus": {
              backgroundColor: "var(--lh-blood-red)",
            },
            "&:focus-visible": {
              outline: "3px solid var(--lh-relic-gold)",
              outlineOffset: "2px",
              backgroundColor: "var(--lh-blood-red)",
            },
            "&.Mui-focusVisible": {
              outline: "3px solid var(--lh-relic-gold)",
              outlineOffset: "2px",
              backgroundColor: "var(--lh-blood-red)",
            },
            "@media (prefers-reduced-motion: reduce)": {
              transition: "none !important",
              transform: "none !important",
            },
            "&.Mui-disabled": {
              opacity: 0.6,
              cursor: "not-allowed",
              boxShadow: "none",
              transform: "none",
              color: "var(--lh-on-media)",
              backgroundColor: "var(--lh-blood-red)",
            },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...rest}
      >
        <SparkleIcon size={20} sx={{ mr: 0.75 }} />
        {children}
      </Button>
    );
  },
);

QuestCtaButton.displayName = "QuestCtaButton";
export default QuestCtaButton;
