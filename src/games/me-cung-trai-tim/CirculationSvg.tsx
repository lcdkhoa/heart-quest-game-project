"use client";

import { Box, keyframes } from "@mui/material";
import { useReducedMotion } from "@/components/icons";
import { PATH, ROUTE, ROUTE_TARGETS } from "./content";

const dash = keyframes`to { stroke-dashoffset: -28; }`;

const DONE = "var(--lh-feedback-success)";
const CURRENT = "var(--lh-feedback-error)";
const IDLE = "var(--lh-text-disabled)";
const ACTIVE = "var(--lh-relic-gold)";
const INFO = "var(--lh-feedback-info)";
const CARD = "var(--lh-surface-card)";
const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, ${CARD})`;

interface CirculationSvgProps {
  /** Current fork, 0-4. */
  step: number;
  /** Number of PATH segments already travelled. */
  reached: number;
  complete: boolean;
}

/** Eleven-node two-loop circulation diagram (g3 `svgRoute`, viewBox 680x440). */
export default function CirculationSvg({ step, reached, complete }: CirculationSvgProps) {
  const reducedMotion = useReducedMotion();
  const targetIdx = ROUTE_TARGETS[step] ?? 1;
  const allDone = complete || reached >= PATH.length - 1;
  const activeNode = complete ? null : ROUTE[step]?.node;

  return (
    <Box
      component="svg"
      viewBox="0 0 680 440"
      role="img"
      aria-label="Sơ đồ hai vòng tuần hoàn máu trong cơ thể"
      sx={{
        display: "block",
        width: "100%",
        height: "auto",
        maxHeight: 410,
        border: "2px solid var(--lh-border-subtle)",
        borderRadius: 3,
        bgcolor: CARD,
        "@media (prefers-reduced-motion: no-preference)": {
          "& .current-line": { animation: `${dash} 0.7s linear infinite` },
        },
      }}
    >
      <g>
        <rect
          x="210"
          y="16"
          width="260"
          height="26"
          rx="13"
          fill={mix(INFO, 18)}
          stroke={INFO}
          strokeWidth="1.2"
        />
        <text
          x="340"
          y="33"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill="var(--lh-text-primary)"
        >
          🫁 VÒNG TUẦN HOÀN PHỔI (NHỎ)
        </text>
        <rect
          x="200"
          y="405"
          width="280"
          height="26"
          rx="13"
          fill={mix(DONE, 18)}
          stroke={DONE}
          strokeWidth="1.2"
        />
        <text
          x="340"
          y="422"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill="var(--lh-text-primary)"
        >
          🌿 VÒNG TUẦN HOÀN CƠ THỂ (LỚN)
        </text>
        <text x="102" y="48" textAnchor="middle" fontSize="11" fontWeight="800" fill={INFO}>
          NỬA PHẢI TIM (CO₂)
        </text>
        <text
          x="580"
          y="48"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill="var(--lh-blood-red)"
        >
          NỬA TRÁI TIM (O₂)
        </text>
      </g>

      <g>
        {PATH.slice(0, -1).map((p1, i) => {
          const p2 = PATH[i + 1];
          const isDone = allDone || i < reached;
          const isCurrent = !isDone && i < targetIdx;
          const color = isDone ? DONE : isCurrent ? CURRENT : IDLE;
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2;
          const angle = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
          return (
            <g key={i}>
              <line
                className={isCurrent ? "current-line" : undefined}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={color}
                strokeWidth={isDone ? 10 : isCurrent ? 11 : 9}
                strokeLinecap="round"
                strokeDasharray={isCurrent ? "16 12" : undefined}
              />
              <polygon
                points="-5,-4 6,0 -5,4"
                transform={`translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${angle.toFixed(1)})`}
                fill={color}
              />
            </g>
          );
        })}
      </g>

      <g>
        {PATH.slice(0, 10).map((p, j) => {
          const isDone = allDone || j < reached;
          const isActive = !isDone && p.name === activeNode;
          const labelY = p.side === "top" ? p.y - 38 : p.y + 36;
          const subY = p.side === "top" ? p.y - 23 : p.y + 50;
          return (
            <g key={j}>
              <circle
                cx={p.x}
                cy={p.y}
                r="20"
                fill={isDone ? mix(DONE, 30) : isActive ? mix(ACTIVE, 30) : CARD}
                stroke={isDone ? DONE : isActive ? ACTIVE : "var(--lh-text-secondary)"}
                strokeWidth={isActive ? 6 : 3}
              />
              {isActive && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="27"
                  fill="none"
                  stroke={ACTIVE}
                  strokeWidth="2.5"
                  opacity="0.6"
                >
                  {reducedMotion ? null : (
                    <>
                      <animate
                        attributeName="r"
                        values="23;31;23"
                        dur="1.5s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.8;0.2;0.8"
                        dur="1.5s"
                        repeatCount="indefinite"
                      />
                    </>
                  )}
                </circle>
              )}
              <text
                x={p.x}
                y={p.y + 5}
                textAnchor="middle"
                fontSize={isDone || isActive ? 14 : 12}
                fontWeight={isDone || isActive ? 900 : 800}
                fill={isDone ? DONE : isActive ? CURRENT : "var(--lh-text-secondary)"}
              >
                {isDone ? "✓" : isActive ? "●" : j + 1}
              </text>
              <text
                x={p.x}
                y={labelY}
                textAnchor="middle"
                fontSize="14"
                fontWeight="800"
                fill="var(--lh-text-primary)"
                style={{ paintOrder: "stroke fill" }}
                stroke={CARD}
                strokeWidth="4"
                strokeLinejoin="round"
              >
                {p.short}
              </text>
              <text
                x={p.x}
                y={subY}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="var(--lh-text-secondary)"
                style={{ paintOrder: "stroke fill" }}
                stroke={CARD}
                strokeWidth="3"
                strokeLinejoin="round"
              >
                {p.sub}
              </text>
            </g>
          );
        })}
      </g>
    </Box>
  );
}
