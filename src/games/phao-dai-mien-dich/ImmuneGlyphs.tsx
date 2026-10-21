import type { SVGProps } from "react";
import { antibodyOutline, ANTIGEN_BASE_Y, ARM_CX, bumpPath, type Shape } from "./bindingShapes";

export interface AntigenGlyphProps extends SVGProps<SVGSVGElement> {
  epitope: Shape;
  size?: number | string;
}

/**
 * Antigen glyph with 2 downward-pointing protruding epitope bumps (spec §4.1, §6.3).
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
      {/* Left bump at ARM_CX[0] */}
      <path
        d={bumpPath(epitope)}
        transform={`translate(${ARM_CX[0]}, ${ANTIGEN_BASE_Y})`}
        fill="var(--lh-feedback-success)"
      />
      {/* Right bump at ARM_CX[1] */}
      <path
        d={bumpPath(epitope)}
        transform={`translate(${ARM_CX[1]}, ${ANTIGEN_BASE_Y})`}
        fill="var(--lh-feedback-success)"
      />
    </svg>
  );
}

export interface AntibodyGlyphProps extends SVGProps<SVGSVGElement> {
  paratope: Shape;
  size?: number | string;
}

/**
 * Antibody Y-shaped glyph with 2 upward-opening recessed paratope notches (spec §4.3, §5, §6.3).
 * Rendered in `--lh-feedback-info` without stroke (M2).
 * Single continuous path without masks or id-based clip paths.
 * Aria-hidden: semantic name is announced by parent button/stage.
 */
export function Antibody({ paratope, size = 80, style, ...rest }: AntibodyGlyphProps) {
  const d = antibodyOutline(paratope);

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
      <path d={d} fill="var(--lh-feedback-info)" />
    </svg>
  );
}
