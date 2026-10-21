import type { CSSProperties } from "react";

export type BloodPart = "rbc" | "wbc" | "platelet" | "plasma";

export interface BloodPartIconProps {
  part: BloodPart;
  className?: string;
  style?: CSSProperties;
}

/**
 * Scalable SVG icon for the 4 human blood components per spec §4.2.
 * Colors strictly consume var(--lh-*) tokens.
 */
export default function BloodPartIcon({ part, className, style }: BloodPartIconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="1em"
      height="1em"
      aria-hidden="true"
      focusable="false"
      data-part={part}
      className={className}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        flexShrink: 0,
        ...style,
      }}
    >
      {part === "rbc" && (
        <g>
          {/* Biconcave disc 3/4 view: darker outer rim, pale center depression */}
          <ellipse
            cx="24"
            cy="24"
            rx="20"
            ry="14"
            transform="rotate(-15 24 24)"
            fill="var(--lh-blood-red)"
          />
          <ellipse
            cx="23.5"
            cy="23"
            rx="10"
            ry="6.5"
            transform="rotate(-15 24 24)"
            fill="var(--lh-rbc-core)"
          />
        </g>
      )}

      {part === "wbc" && (
        <g>
          {/* White cell: slightly ruffled contour with 3-lobed nucleus */}
          <path
            d="M24 5 C30 4 36 7 40 12 C44 17 45 23 44 29 C42 35 38 40 33 42 C27 45 20 44 15 42 C9 39 5 34 4 28 C3 21 6 15 10 10 C14 6 19 6 24 5 Z"
            fill="var(--lh-surface-card)"
            stroke="var(--lh-wbc-stroke)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Connecting nuclear bridge and 3 lobes */}
          <path
            d="M18 21 Q23.5 19.5 29 19 Q27.5 24.5 25 29 Q21 25.5 18 21 Z"
            fill="var(--lh-wbc-nucleus)"
          />
          <circle cx="18" cy="21" r="5" fill="var(--lh-wbc-nucleus)" />
          <circle cx="29" cy="19" r="4.5" fill="var(--lh-wbc-nucleus)" />
          <circle cx="25" cy="29" r="5" fill="var(--lh-wbc-nucleus)" />
        </g>
      )}

      {part === "platelet" && (
        <g>
          {/* Platelets: 3 irregular cellular fragments (never a star) */}
          <polygon
            points="12,18 20,13 23,20 15,24"
            fill="var(--lh-platelet)"
            stroke="var(--lh-platelet-stroke)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="28,14 38,17 35,27 26,23"
            fill="var(--lh-platelet)"
            stroke="var(--lh-platelet-stroke)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="18,31 29,28 27,38 16,37"
            fill="var(--lh-platelet)"
            stroke="var(--lh-platelet-stroke)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      )}

      {part === "plasma" && (
        <g>
          {/* Plasma: straw-yellow fluid droplet with white sheen */}
          <path
            d="M24 6 C24 6 11 22 11 31 C11 38.5 16.8 43 24 43 C31.2 43 37 38.5 37 31 C37 22 24 6 24 6 Z"
            fill="var(--lh-plasma)"
            stroke="var(--lh-plasma-stroke)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M18 25 C16 28 16 33 19 37"
            fill="none"
            stroke="var(--lh-surface-card)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
