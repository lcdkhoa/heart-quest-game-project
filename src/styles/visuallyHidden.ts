import type { SxProps, Theme } from "@mui/material/styles";

/**
 * Standard CSS rules for visually hidden elements (accessible to screen readers only).
 * Values for width, height, and margin MUST be strings ("1px", "-1px") because numeric
 * values in MUI `sx` are interpreted as theme multipliers (1 = 100% or spacing(1)).
 */
export const visuallyHiddenSx: SxProps<Theme> = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};

export const visuallyHidden = visuallyHiddenSx;
