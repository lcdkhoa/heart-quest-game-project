import type { ChamberId } from "./content";

export type ChamberState = "glow" | "wrong";

/** Hit areas in viewBox units (g3:963 `.heartclick`), later entries sit on top of earlier ones. */
export const HEART_VIEWBOX = { w: 560, h: 500 } as const;
export const CHAMBER_HITS: Record<ChamberId, { x: number; y: number; w: number; h: number }> = {
  ra: { x: 136, y: 123, w: 140, h: 122 },
  rv: { x: 135, y: 240, w: 141, h: 166 },
  la: { x: 286, y: 118, w: 133, h: 125 },
  lv: { x: 282, y: 238, w: 138, h: 176 },
};

const BLUE = "var(--lh-feedback-info)";
const RED = "var(--lh-blood-red)";
const ROSE = "var(--lh-feedback-error)";
const GOLD = "var(--lh-relic-gold)";
const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, white)`;

const CHAMBERS: { id: ChamberId; d: string; from: string; to: string }[] = [
  {
    id: "ra",
    d: "M155 144 C180 121 214 117 238 128 C255 136 266 152 266 179 L266 234 C213 244 186 244 147 230 C143 206 141 172 155 144 Z",
    from: mix(BLUE, 45),
    to: mix(BLUE, 85),
  },
  {
    id: "rv",
    d: "M148 252 C195 258 225 257 272 251 L271 396 C229 386 195 367 172 339 C158 321 149 293 148 252 Z",
    from: mix(BLUE, 60),
    to: BLUE,
  },
  {
    id: "la",
    d: "M293 130 C313 119 346 120 371 132 C393 144 408 164 408 187 C408 205 403 220 394 228 C354 240 328 241 293 234 Z",
    from: mix(RED, 45),
    to: mix(RED, 80),
  },
  {
    id: "lv",
    d: "M290 252 C339 249 372 242 411 229 C410 288 396 332 372 361 C351 387 322 402 286 407 Z",
    from: mix(RED, 70),
    to: RED,
  },
];

const SMALL = { font: "800 14px system-ui, sans-serif", fill: "var(--lh-text-secondary)" } as const;

interface HeartSvgProps {
  states: Partial<Record<ChamberId, ChamberState>>;
}

/** Decorative heart cross-section (g3:963); the chambers are operated through overlay buttons. */
export default function HeartSvg({ states }: HeartSvgProps) {
  return (
    <svg
      viewBox={`0 0 ${HEART_VIEWBOX.w} ${HEART_VIEWBOX.h}`}
      role="img"
      aria-label="Mô phỏng trái tim cắt lớp với bốn buồng tim có thể nhấn"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <defs>
        <linearGradient id="hq-panelbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: mix(GOLD, 12) }} />
          <stop offset="0.55" style={{ stopColor: mix(BLUE, 10) }} />
          <stop offset="1" style={{ stopColor: mix(ROSE, 12) }} />
        </linearGradient>
        <linearGradient id="hq-outer" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: mix(ROSE, 55) }} />
          <stop offset="0.55" style={{ stopColor: mix(ROSE, 85) }} />
          <stop offset="1" style={{ stopColor: ROSE }} />
        </linearGradient>
        {CHAMBERS.map((c) => (
          <linearGradient key={c.id} id={`hq-${c.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: c.from }} />
            <stop offset="1" style={{ stopColor: c.to }} />
          </linearGradient>
        ))}
      </defs>
      <rect width="560" height="500" rx="28" fill="url(#hq-panelbg)" />
      <g opacity="0.55">
        <circle cx="76" cy="71" r="12" style={{ fill: GOLD }} />
        <circle cx="104" cy="98" r="8" style={{ fill: mix(ROSE, 60) }} />
        <circle cx="478" cy="81" r="15" style={{ fill: mix(BLUE, 45) }} />
        <circle cx="452" cy="113" r="8" style={{ fill: GOLD }} />
        <circle cx="503" cy="388" r="10" style={{ fill: mix(ROSE, 50) }} />
      </g>
      <path
        d="M165 115 C165 58 240 44 278 99 C317 41 394 59 394 117 C394 140 383 162 361 178 L361 118 L328 118 C296 118 282 132 281 160 C280 131 264 118 232 118 L198 118 L198 176 C176 160 165 138 165 115Z"
        style={{ fill: mix(BLUE, 70) }}
        opacity="0.95"
      />
      <path
        d="M319 117 C340 92 385 97 403 121 C420 144 416 174 397 191 L373 171 C385 159 385 140 374 131 C364 123 347 127 340 140 Z"
        style={{ fill: mix(RED, 60) }}
        opacity="0.9"
      />
      <path
        d="M280 118 C233 47 127 62 96 132 C65 201 111 320 212 402 C238 423 263 438 279 446 C292 440 313 426 339 404 C448 316 496 190 464 122 C434 57 325 47 280 118Z"
        fill="url(#hq-outer)"
        style={{ stroke: ROSE }}
        strokeWidth="10"
      />
      <g stroke="white" strokeLinecap="round" fill="none">
        <path d="M280 145 L280 407" strokeWidth="18" opacity="0.95" />
        <path d="M161 248 C207 244 234 242 274 243" strokeWidth="11" />
        <path d="M286 241 C333 239 371 236 405 224" strokeWidth="11" />
      </g>
      {CHAMBERS.map((c) => {
        const s = states[c.id];
        return (
          <path
            key={c.id}
            d={c.d}
            fill={`url(#hq-${c.id})`}
            strokeWidth={s === "glow" ? 13 : s === "wrong" ? 12 : 8}
            style={{
              stroke: s === "glow" ? GOLD : s === "wrong" ? ROSE : "white",
              transition: "stroke-width 0.18s",
            }}
          />
        );
      })}
      <text x="186" y="71" style={{ font: "900 18px system-ui, sans-serif", fill: BLUE }}>
        BÊN PHẢI
      </text>
      <text x="378" y="71" style={{ font: "900 18px system-ui, sans-serif", fill: RED }}>
        BÊN TRÁI
      </text>
      <text x="179" y="283" style={SMALL}>
        Máu từ cơ thể
      </text>
      <text x="384" y="282" style={SMALL}>
        Máu đi cơ thể
      </text>
      <text x="280" y="476" textAnchor="middle" style={SMALL}>
        Mô phỏng trái tim cắt lớp • chạm vào buồng tim theo yêu cầu
      </text>
    </svg>
  );
}
