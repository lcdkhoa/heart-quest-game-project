import { BADGE_COLORS, BADGE_PATHS, type BadgeKind } from "./badges";

export interface RelicBadgeIconProps {
  kind: BadgeKind;
  /** Width & height in px. Default 24. */
  size?: number;
  /** Fill colour; defaults to the relic's own badge colour. */
  color?: string;
  className?: string;
}

/** Decorative inline-SVG relic badge, drawn from the same paths as the certificate and map. */
export default function RelicBadgeIcon({
  kind,
  size = 24,
  color = BADGE_COLORS[kind],
  className,
}: RelicBadgeIconProps) {
  return (
    <svg
      viewBox="-30 -30 60 60"
      width={size}
      height={size}
      focusable="false"
      aria-hidden="true"
      className={className}
      style={{
        display: "inline-block",
        flexShrink: 0,
        verticalAlign: "-0.2em",
        overflow: "visible",
      }}
    >
      <path d={BADGE_PATHS[kind]} fill={color} />
    </svg>
  );
}
