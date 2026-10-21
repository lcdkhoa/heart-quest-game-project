import * as React from "react";
import { bumpPath, notchSegment, Shape } from "./bindingShapes";

export interface AntigenGlyphProps extends React.SVGProps<SVGSVGElement> {
  epitope: Shape;
  size?: number | string;
}

/**
 * Antigen glyph with 2 downward-pointing protruding epitope bumps (spec §6.3).
 * Rendered in `--lh-feedback-success`.
 * Aria-hidden: semantic name is announced by parent button/stage.
 */
export function Antigen({ epitope, size = 64, style, ...rest }: AntigenGlyphProps) {
  return (
    <svg
      viewBox="0 0 100 48"
      width={size}
      height={typeof size === "number" ? size * 0.48 : "auto"}
      aria-hidden="true"
      data-shape={epitope}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        overflow: "visible",
        ...style,
      }}
      {...rest}
    >
      {/* Antigen main body: rounded block / capsule */}
      <rect x="8" y="6" width="84" height="22" rx="11" fill="var(--lh-feedback-success)" />
      {/* Left bump at cx = 24 */}
      <path d={bumpPath(epitope)} transform="translate(24, 28)" fill="var(--lh-feedback-success)" />
      {/* Right bump at cx = 76 */}
      <path d={bumpPath(epitope)} transform="translate(76, 28)" fill="var(--lh-feedback-success)" />
    </svg>
  );
}

export interface AntibodyGlyphProps extends React.SVGProps<SVGSVGElement> {
  paratope: Shape;
  size?: number | string;
}

/**
 * Antibody Y-shaped glyph with 2 upward-opening recessed paratope notches (spec §6.3).
 * Rendered in `--lh-feedback-info`.
 * Single continuous path without masks or id-based clip paths.
 * Aria-hidden: semantic name is announced by parent button/stage.
 */
export function Antibody({ paratope, size = 80, style, ...rest }: AntibodyGlyphProps) {
  // Construct a single continuous Y-shape outline path with the two notches.
  // Left arm tip: x = 12..36 (center 24), top y = 20.
  // Right arm tip: x = 64..88 (center 76), top y = 20.
  const d = [
    "M 12 20",
    "L 16 20",
    notchSegment(paratope, 24, 20),
    "L 36 20",
    "C 36 44, 42 54, 44 58",
    "C 46 62, 54 62, 56 58",
    "C 58 54, 64 44, 64 20",
    "L 68 20",
    notchSegment(paratope, 76, 20),
    "L 88 20",
    "C 88 44, 62 55, 58 64",
    "L 58 92",
    "C 58 96, 42 96, 42 92",
    "L 42 64",
    "C 38 55, 12 44, 12 20",
    "Z",
  ].join(" ");

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      data-shape={paratope}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        overflow: "visible",
        ...style,
      }}
      {...rest}
    >
      <path
        d={d}
        fill="var(--lh-feedback-info)"
        stroke="var(--lh-feedback-info)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
