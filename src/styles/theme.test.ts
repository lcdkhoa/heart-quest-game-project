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
});
