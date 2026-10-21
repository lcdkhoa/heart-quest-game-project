import { describe, expect, it } from "vitest";
import { createAppTheme } from "./theme";

describe("createAppTheme", () => {
  it("exposes Nhà Nhỏ primary and the game accent vars", () => {
    const theme = createAppTheme();
    expect(theme.palette.primary.main).toBe("#1F5C43");
    expect(theme.vars).toBeTruthy();
  });
});

describe("game accent CSS variables", () => {
  it("emits relic gold and blood red on :root", () => {
    const overrides = createAppTheme().components?.MuiCssBaseline?.styleOverrides as Record<
      string,
      Record<string, string>
    >;
    expect(overrides[":root"]["--lh-relic-gold"]).toBe("#C99339");
    expect(overrides[":root"]["--lh-blood-red"]).toBe("#B93E22");
  });

  it("emits 7 blood component tokens with exact values per spec §4.1", () => {
    const rootVars = (
      createAppTheme().components?.MuiCssBaseline?.styleOverrides as Record<
        string,
        Record<string, string>
      >
    )[":root"];
    expect(rootVars["--lh-plasma"]).toBe("#F5D76E");
    expect(rootVars["--lh-plasma-stroke"]).toBe("#82591D");
    expect(rootVars["--lh-rbc-core"]).toBe("#E68D6F");
    expect(rootVars["--lh-wbc-stroke"]).toBe("#6B6557");
    expect(rootVars["--lh-wbc-nucleus"]).toBe("#8E7CC3");
    expect(rootVars["--lh-platelet"]).toBe("#EAA7B3");
    expect(rootVars["--lh-platelet-stroke"]).toBe("#A62839");
  });
});
