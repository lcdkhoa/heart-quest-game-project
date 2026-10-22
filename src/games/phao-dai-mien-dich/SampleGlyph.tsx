import BloodPartIcon from "@/games/vuong-quoc-mau/BloodPartIcon";
import type { SampleKind } from "./content";

const GREEN = "var(--lh-feedback-success)";

/**
 * Decorative microscope sample (the owning button carries the accessible name).
 * Blood parts reuse the chapter-1 icons so students recognise them; bacteria keep their own glyphs.
 */
export default function SampleGlyph({ kind }: { kind: SampleKind }) {
  if (kind === "rbc" || kind === "wbc" || kind === "platelet" || kind === "plasma") {
    return <BloodPartIcon part={kind} style={{ width: "100%", height: "100%" }} />;
  }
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
    </svg>
  );
}
