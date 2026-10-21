import { useReducedMotion } from "@/components/icons/useReducedMotion";
import { Box } from "@mui/material";
import * as React from "react";
import { Shape } from "./bindingShapes";
import { Antibody, Antigen } from "./ImmuneGlyphs";

export interface BindingStageProps {
  epitope: Shape;
  paratope?: Shape;
  state: "idle" | "docked" | "rejected";
  label: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Timing bounds per spec §6.3: docked <= 450ms, bounce <= 550ms */
export const BIND_MS = 400;
export const BOUNCE_MS = 500;

/**
 * Visual lock-and-key stage pairing an Antigen with an Antibody (spec §6.3).
 * Renders in three states: idle, docked, rejected.
 * Respects prefers-reduced-motion via useReducedMotion.
 */
export function BindingStage({
  epitope,
  paratope,
  state,
  label,
  className,
  style,
}: BindingStageProps) {
  const reduced = useReducedMotion();

  const borderColor =
    state === "docked"
      ? "var(--lh-feedback-success)"
      : state === "rejected"
        ? "var(--lh-feedback-error)"
        : "var(--lh-border-subtle)";

  const glow =
    state === "docked"
      ? "0 0 14px color-mix(in srgb, var(--lh-feedback-success) 35%, transparent)"
      : state === "rejected"
        ? "0 0 10px color-mix(in srgb, var(--lh-feedback-error) 30%, transparent)"
        : "none";

  // Antigen vertical translation logic:
  // idle: translateY(0)
  // docked: translateY(24px) flush into antibody notches
  // rejected: bounces against notch shoulders then back to 0
  const antigenTransform = state === "docked" ? "translateY(24px)" : "translateY(0)";

  const antigenAnimation = reduced
    ? "none"
    : state === "rejected"
      ? `hqRejectBounce ${BOUNCE_MS}ms ease-in-out`
      : "none";

  const antigenTransition = reduced
    ? "none"
    : state === "docked"
      ? `transform ${BIND_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`
      : "none";

  return (
    <Box
      role="img"
      aria-label={label}
      data-state={state}
      data-motion={reduced ? "reduced" : "standard"}
      data-epitope={epitope}
      data-paratope={paratope}
      className={className}
      sx={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        p: 1.5,
        borderRadius: "16px",
        bgcolor: "var(--lh-surface-card)",
        border: `2px solid ${borderColor}`,
        boxShadow: glow,
        transition: reduced ? "none" : "border-color 300ms, box-shadow 300ms",
        maxWidth: 240,
        width: "100%",
        "@keyframes hqRejectBounce": {
          "0%": { transform: "translateY(0)" },
          "25%": { transform: "translateY(14px)" },
          "40%": { transform: "translateY(14px) translateX(-4px)" },
          "55%": { transform: "translateY(14px) translateX(4px)" },
          "70%": { transform: "translateY(14px) translateX(-3px)" },
          "85%": { transform: "translateY(8px) translateX(1px)" },
          "100%": { transform: "translateY(0)" },
        },
        ...style,
      }}
    >
      <svg
        viewBox="0 0 100 136"
        width="100%"
        height="auto"
        aria-hidden="true"
        style={{
          display: "block",
          overflow: "visible",
          maxWidth: 180,
        }}
      >
        {/* Top: Antigen */}
        <g
          data-testid="antigen-group"
          style={{
            transform: antigenTransform,
            animation: antigenAnimation,
            transition: antigenTransition,
          }}
        >
          <Antigen epitope={epitope} size={100} />
        </g>

        {/* Bottom: Antibody or empty placeholder */}
        <g transform="translate(0, 32)" data-testid="antibody-group">
          {paratope ? (
            <Antibody paratope={paratope} size={100} />
          ) : (
            /* Empty placeholder slot */
            <g opacity={0.6}>
              <path
                d="M 12 20 L 36 20 C 36 44, 42 54, 44 58 C 46 62, 54 62, 56 58 C 58 54, 64 44, 64 20 L 88 20 C 88 44, 62 55, 58 64 L 58 92 C 58 96, 42 96, 42 92 L 42 64 C 38 55, 12 44, 12 20 Z"
                fill="none"
                stroke="var(--lh-border-subtle)"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinejoin="round"
              />
              <text
                x="50"
                y="52"
                textAnchor="middle"
                fontSize="10"
                fill="var(--lh-border-subtle)"
                fontWeight="bold"
              >
                Kháng thể
              </text>
            </g>
          )}
        </g>
      </svg>
    </Box>
  );
}
