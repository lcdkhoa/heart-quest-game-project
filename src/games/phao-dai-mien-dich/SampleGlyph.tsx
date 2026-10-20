import type { SampleKind } from "./content";

const GREEN = "var(--lh-feedback-success)";
const RED = "var(--lh-blood-red)";
const GOLD = "var(--lh-relic-gold)";
const BLUE = "var(--lh-action-primary)";
const GREY = "var(--lh-text-disabled)";

/** Decorative microscope sample (the owning button carries the accessible name). */
export default function SampleGlyph({ kind }: { kind: SampleKind }) {
  return (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true" focusable="false">
      {kind === "bacteria-rod" && (
        <>
          <rect
            x="5"
            y="8"
            width="7"
            height="24"
            rx="3.5"
            fill={GREEN}
            transform="rotate(-25 20 20)"
          />
          <rect
            x="16"
            y="8"
            width="7"
            height="24"
            rx="3.5"
            fill={GREEN}
            transform="rotate(-25 20 20)"
          />
          <rect
            x="27"
            y="8"
            width="7"
            height="24"
            rx="3.5"
            fill={GREEN}
            transform="rotate(-25 20 20)"
          />
        </>
      )}
      {kind === "bacteria-cocci" && (
        <>
          <circle cx="13" cy="13" r="7" fill={GREEN} />
          <circle cx="27" cy="13" r="7" fill={GREEN} />
          <circle cx="13" cy="27" r="7" fill={GREEN} />
          <circle cx="27" cy="27" r="7" fill={GREEN} />
        </>
      )}
      {kind === "bacteria-spiral" && (
        <path
          d="M5 28 C10 6 15 6 20 20 C25 34 30 34 35 12"
          fill="none"
          stroke={GREEN}
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      {kind === "rbc" && (
        <>
          <circle cx="20" cy="20" r="15" fill={RED} />
          <circle
            cx="20"
            cy="20"
            r="6"
            fill={RED}
            opacity="0.55"
            stroke="currentColor"
            strokeWidth="0.5"
          />
        </>
      )}
      {kind === "body" && (
        <>
          <circle cx="20" cy="20" r="16" fill={BLUE} opacity="0.35" />
          <circle cx="20" cy="20" r="7" fill={BLUE} />
        </>
      )}
      {kind === "platelet" && (
        <ellipse cx="20" cy="20" rx="8" ry="5" fill={GOLD} transform="rotate(30 20 20)" />
      )}
      {kind === "debris" && <polygon points="8,30 14,10 24,14 32,26 20,34" fill={GREY} />}
    </svg>
  );
}
