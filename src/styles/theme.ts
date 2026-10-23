// Adds `theme.vars` + channel tokens (mainChannel, paperChannel, …) to the
// theme types — the official augmentation for CSS-variables themes.
import type {} from "@mui/material/themeCssVarsAugmentation";
import { createTheme, type Shadows, type Theme } from "@mui/material/styles";

import { fonts, radius, ramps } from "./brand.config";
import { semantic, semanticCssVars } from "./semantic";

interface TypographyVariant extends Record<string, string | number | undefined> {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight?: number;
}

interface TypographyConfig {
  fontFamily: string;
  fontWeightLight: number;
  fontWeightRegular: number;
  fontWeightMedium: number;
  fontWeightBold: number;
  h1: TypographyVariant;
  h2: TypographyVariant;
  h3: TypographyVariant;
  h4: TypographyVariant;
  h5: TypographyVariant;
  h6: TypographyVariant;
  body1: TypographyVariant;
  body2: TypographyVariant;
  body3: TypographyVariant;
  subtitle1: TypographyVariant;
  subtitle2: TypographyVariant;
  button: TypographyVariant;
  caption: TypographyVariant;
  caption1: TypographyVariant;
  caption2: TypographyVariant;
  caption3: TypographyVariant;
}

function buildTypography(): TypographyConfig {
  const display = fonts.display;
  const body = fonts.body;
  const mono = fonts.mono;
  return {
    fontFamily: body,
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,

    // Display — serif/rounded display voice, h1–h4 ONLY per the "Nhà Nhỏ"
    // discipline: display faces lose crispness below ~22px, so h5/h6 hand over
    // to the body sans.
    h1: {
      fontFamily: display,
      fontSize: "2.75rem", // 44px
      fontWeight: 700,
      lineHeight: 1.15,
      letterSpacing: "-0.015em",
    },
    h2: {
      fontFamily: display,
      fontSize: "2.125rem", // 34px
      fontWeight: 600,
      lineHeight: 1.2,
      letterSpacing: "-0.01em",
    },
    h3: {
      fontFamily: display,
      fontSize: "1.6875rem", // 27px
      fontWeight: 600,
      lineHeight: 1.25,
      letterSpacing: "-0.005em",
    },
    h4: {
      fontFamily: display,
      fontSize: "1.375rem", // 22px
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h5: {
      fontFamily: body,
      fontSize: "1.125rem", // 18px
      fontWeight: 700,
      lineHeight: 1.4,
    },
    h6: {
      fontFamily: body,
      fontSize: "1rem", // 16px
      fontWeight: 700,
      lineHeight: 1.5,
    },

    // Body — generous line-height for sustained reading. The body faces run
    // light at equal weight, so labels/buttons run 600–800.
    body1: {
      fontFamily: body,
      fontSize: "1.0625rem", // 17px — reading size for lessons
      fontWeight: 400,
      lineHeight: 1.75,
      letterSpacing: "0em",
    },
    body2: {
      fontFamily: body,
      fontSize: "0.9375rem", // 15px
      fontWeight: 400,
      lineHeight: 1.7,
      letterSpacing: "0em",
    },
    body3: {
      fontFamily: body,
      fontSize: "0.8125rem", // 13px
      fontWeight: 400,
      lineHeight: 1.6,
    },

    subtitle1: {
      fontFamily: body,
      fontSize: "1.0625rem", // 17px
      fontWeight: 600,
      lineHeight: 1.6,
    },

    // Bậc NHÃN TRƯỜNG (Đ-7 / D-384). Trước đây variant này không được khai nên
    // giá trị của nó là default MUI — tức nằm NGOÀI quyền điều khiển của theme.
    // Đo được bằng probe, chỉ hai thuộc tính thật sự lệch: fontWeight 500 (dù
    // 26/39 call site cưỡng chế 600 bằng `sx` ⇒ 600 là ý định thật của
    // codebase) và lineHeight 1.57. fontSize đã đúng 0.875rem và fontFamily đã
    // đúng font theme, nên khai lại đúng chúng để giá trị không nhảy.
    subtitle2: {
      fontFamily: body,
      fontSize: "0.875rem", // 14px
      fontWeight: 600,
      lineHeight: 1.5,
    },

    button: {
      fontFamily: body,
      fontSize: "0.9375rem",
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: "0.01em",
    },

    // Captions / labels.
    caption: {
      fontFamily: body,
      fontSize: "0.8125rem",
      fontWeight: 600,
      lineHeight: 1.4,
    },
    caption1: {
      fontFamily: body,
      fontSize: "0.8125rem",
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: "0.02em",
    },
    caption2: {
      fontFamily: body,
      fontSize: "0.6875rem", // 11px
      fontWeight: 600,
      lineHeight: 1.4,
      letterSpacing: "0.04em",
    },
    caption3: {
      fontFamily: mono, // data/IDs/eyebrows
      fontSize: "0.625rem", // 10px
      fontWeight: 500,
      lineHeight: 1.4,
      letterSpacing: "0.06em",
    },
  };
}

// ── Soft, brand-tinted elevation ─────────────────────────────────────────────
// MUI requires exactly 25 entries (index 0 = "none"). The tint comes from the
// `--lh-shadow-rgb` CSS variable (semantic.ts).
function buildShadows(): Shadows {
  const base = (level: number) =>
    `0px ${level}px ${level * 2.2}px rgba(var(--lh-shadow-rgb),${(0.04 + level * 0.012).toFixed(3)}), ` +
    `0px ${Math.round(level / 2)}px ${level}px rgba(var(--lh-shadow-rgb),${(0.03 + level * 0.006).toFixed(3)})`;

  const shadows = ["none"];
  for (let i = 1; i < 25; i += 1) shadows.push(base(i));
  return shadows as Shadows;
}

// Merge the full brand ramp (50→900) into a semantic palette color so `sx`
// paths like `bgcolor: "primary.50"` / `success.50` / `neutral.100` resolve.
// MUI maps only main/light/dark/contrastText by default; an unresolved path is
// silently passed through as invalid CSS (the background just never renders).
// See audit UI-H1. Base fields win over ramp keys on any overlap.
function withRamp<T extends object>(base: T, ramp: Partial<Record<number, string>>): T {
  return { ...ramp, ...base };
}

function buildPalette() {
  const c = semantic;
  return {
    ...c,
    primary: withRamp(c.primary, ramps.primary),
    secondary: withRamp(c.secondary, ramps.accent),
    success: withRamp(c.success, ramps.success),
    error: withRamp(c.error, ramps.error),
    warning: withRamp(c.warning, ramps.premium),
    info: withRamp(c.info, ramps.info),
    // `neutral` is a custom palette color (not one of MUI's defaults) so the
    // many `neutral.50/100/…/900` sx references resolve to the brand grays.
    neutral: { ...ramps.neutral, main: ramps.neutral[500], contrastText: ramps.neutral[0] },
    table: c.table,
  };
}

// ── The single app theme, MUI CSS-variables mode ─────────────────────────────
// The app is light-only. Every palette value resolves to a CSS variable.
export function createAppTheme(): Theme {
  return createTheme({
    cssVariables: true,
    colorSchemes: {
      light: { palette: buildPalette() },
    },
    typography: buildTypography(),
    shape: {
      borderRadius: radius.md, // 18px — soft, premium default
    },
    shadows: buildShadows(),
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          // The --lh-* semantic role vars (semantic.ts), incl. game accents.
          ":root": {
            ...semanticCssVars(),
          },
          // The sticky glass HUD (md and up) must not cover the element Tab/anchors scroll to (spec O16).
          // 900px = MUI default `md`; below it the HUD is static.
          html: {
            "@media (min-width:900px)": { scrollPaddingTop: "var(--lh-hud-offset)" },
          },
          body: {
            // Smooth font rendering for the webfonts.
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          },
          // Visible, on-brand keyboard focus ring everywhere.
          "*:focus-visible": {
            outline: "2px solid var(--lh-action-primary)",
            outlineOffset: "2px",
          },
          "::selection": {
            background: "var(--lh-selection-bg)",
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            textTransform: "none",
            borderRadius: radius.sm, // 12px
            fontWeight: 700, // rounded faces read solid at 700 — lighter than the old 800
            paddingInline: 18,
            minHeight: 44, // touch-target floor
          },
        },
      },
      // Round every outlined input/select/textarea to match the buttons/cards
      // (Playful-Editorial §6 forms). Global — no per-field edits.
      MuiOutlinedInput: {
        styleOverrides: {
          root: { borderRadius: radius.sm }, // 12px
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: radius.xs, fontWeight: 600 }, // 8px
        },
      },
      MuiFormLabel: {
        styleOverrides: {
          asterisk: {
            color: "var(--lh-feedback-error)",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          rounded: { borderRadius: radius.md },
        },
      },
      // Unified tooltip surface across the app: white panel with dark text,
      // driven by the --lh-tooltip-* vars. Supports rich HTML bodies
      // (links/bold) — see ModernHelpTooltip.
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: "var(--lh-tooltip-bg)",
            color: "var(--lh-tooltip-text)",
            border: "1px solid var(--lh-tooltip-border)",
            borderRadius: radius.sm,
            fontSize: "0.78rem",
            fontWeight: 500,
            lineHeight: 1.5,
            paddingInline: 10,
            paddingBlock: 7,
            maxWidth: 300,
            boxShadow: buildShadows()[3],
            "& a": {
              color: "var(--mui-palette-info-main)",
              textDecoration: "underline",
              fontWeight: 600,
            },
            "& a:hover": { textDecoration: "none" },
            "& b, & strong": { fontWeight: 700 },
          },
          arrow: {
            color: "var(--lh-tooltip-bg)",
          },
        },
      },
    },
  });
}

declare module "@mui/material/styles" {
  // Custom surfaces carried by the semantic layer (semantic.ts).
  interface TypeBackground {
    body: string;
    header: string;
    footer: string;
  }
  interface Palette {
    table: {
      headerBg: string;
      headerText: string;
      rowBg: string;
    };
    neutral: Record<number, string> & { main: string; contrastText: string };
  }
  interface PaletteOptions {
    table?: {
      headerBg?: string;
      headerText?: string;
      rowBg?: string;
    };
    neutral?: Record<number, string> & { main: string; contrastText: string };
  }
}
