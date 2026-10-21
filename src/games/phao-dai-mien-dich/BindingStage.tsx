"use client";

import type { CSSProperties } from "react";
import { Box } from "@mui/material";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import {
  antibodyOutline,
  ANTIBODY_OFFSET_Y,
  DOCK_OFFSET,
  restGap,
  type Shape,
} from "./bindingShapes";
import { Antibody, Antigen } from "./ImmuneGlyphs";

export interface BindingStageProps {
  epitope: Shape;
  paratope?: Shape;
  state: "idle" | "docked" | "rejected";
  label: string;
  attempt?: number;
  className?: string;
  style?: CSSProperties;
}

/** Timing bounds per spec §6.3: docked <= 450ms, bounce <= 550ms */
export const BIND_MS = 400;
export const BOUNCE_MS = 500;

/**
 * Visual lock-and-key stage pairing an Antigen with an Antibody (spec §4, §5, §6.3).
 * Renders in three states: idle, docked, rejected.
 * Respects prefers-reduced-motion via useReducedMotion.
 */
export function BindingStage({
  epitope,
  paratope,
  state,
  label,
  attempt,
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

  const gap = paratope ? restGap(epitope, paratope) : 0;
  const stop = DOCK_OFFSET - gap;

  // Vertical translation:
  // In reduced-motion: idle at 0, docked at DOCK_OFFSET, rejected at stop.
  // In standard motion: idle and rejected rest at 0, docked transitions to DOCK_OFFSET.
  const antigenTransform = reduced
    ? state === "docked"
      ? `translateY(${DOCK_OFFSET}px)`
      : state === "rejected"
        ? `translateY(${stop}px)`
        : "translateY(0)"
    : state === "docked"
      ? `translateY(${DOCK_OFFSET}px)`
      : "translateY(0)";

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
          "25%": { transform: "translateY(var(--hq-reject-y))" },
          "40%": { transform: "translateY(var(--hq-reject-y)) translateX(-4px)" },
          "55%": { transform: "translateY(var(--hq-reject-y)) translateX(4px)" },
          "70%": { transform: "translateY(var(--hq-reject-y)) translateX(-3px)" },
          "85%": { transform: "translateY(calc(var(--hq-reject-y) * 0.6)) translateX(1px)" },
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
          key={attempt}
          data-testid="antigen-group"
          data-stop={stop}
          style={{
            transform: antigenTransform,
            animation: antigenAnimation,
            transition: antigenTransition,
            ...({ "--hq-reject-y": `${stop}px` } as CSSProperties),
          }}
        >
          <Antigen epitope={epitope} size={100} />
        </g>

        {/* Bottom: Antibody or empty placeholder */}
        <g transform={`translate(0, ${ANTIBODY_OFFSET_Y})`} data-testid="antibody-group">
          {paratope ? (
            <Antibody paratope={paratope} size={100} />
          ) : (
            /* Empty placeholder slot */
            <g>
              <path
                d={antibodyOutline()}
                fill="none"
                stroke="var(--lh-border-subtle)"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinejoin="round"
                opacity={0.6}
              />
              <text
                x="50"
                y="52"
                textAnchor="middle"
                fontSize="10"
                fill="var(--lh-text-secondary)"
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
