const AXIS = "var(--lh-text-secondary)";
const GRID = "var(--lh-border-subtle)";
const FIRST = "var(--lh-relic-gold)";
const SECOND = "var(--lh-action-primary)";

/** Qualitative primary vs secondary immune-response curves (g2:68, tokens instead of hex). */
export default function MemoryChart({ label }: { label: string }) {
  return (
    <svg
      viewBox="0 0 540 300"
      role="img"
      aria-label={label}
      style={{ width: "100%", height: "auto", display: "block", maxWidth: 540, margin: "0 auto" }}
    >
      <rect width="540" height="300" rx="15" fill="var(--lh-surface-card)" />
      <path d="M55 24 V247 H515" fill="none" stroke={AXIS} strokeWidth="2" />
      <g stroke={GRID} strokeWidth="1" strokeDasharray="4 6">
        <path d="M55 180H510M55 110H510M55 40H510" />
      </g>
      <path
        d="M65 238 C100 238 112 235 130 220 S165 175 190 183 S226 229 247 238"
        stroke={FIRST}
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M285 238 C302 238 312 158 340 88 S400 38 430 40 S478 63 508 99"
        fill="none"
        stroke={SECOND}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g fill={AXIS} fontSize="14">
        <text x="68" y="27">
          Mức độ đáp ứng (tương đối)
        </text>
        <text x="408" y="277">
          Thời gian
        </text>
        <path
          d="M476 272 H496 M490 267 L496 272 L490 277"
          fill="none"
          stroke={AXIS}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="270" y="264" fontSize="12">
          Tái tiếp xúc
        </text>
      </g>
      <text x="92" y="171" fill={FIRST} fontSize="15" fontWeight="bold">
        Lần đầu
      </text>
      <text x="346" y="25" fill={SECOND} fontSize="15" fontWeight="bold">
        Gặp lại
      </text>
      <path d="M268 36V247" stroke={AXIS} strokeDasharray="5 5" />
    </svg>
  );
}
