// @vitest-environment jsdom
import React from "react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "../../test/render";
import {
  CheckIcon,
  ClockIcon,
  LockIcon,
  PauseIcon,
  PlayIcon,
  ReplayIcon,
  RestartIcon,
  Rewind10Icon,
} from "../components/icons";
import { createAppTheme } from "./theme";

describe("createAppTheme", () => {
  it("exposes Nhà Nhỏ primary and the game accent vars", () => {
    const theme = createAppTheme();
    expect(theme.palette.primary.main).toBe("#1F5C43");
    expect(theme.vars).toBeTruthy();
  });
});

describe("quest stage tokens", () => {
  it("exposes the stage layout tiers", async () => {
    const { layout } = await import("./brand.config");
    expect(layout.stage).toBe(1200);
    expect(layout.focus).toBe(1000);
    expect(layout.gutterMobile).toBe(16);
  });

  it("emits veil, per-scene sky and HUD offset vars on :root", () => {
    const rootVars = (
      createAppTheme().components?.MuiCssBaseline?.styleOverrides as Record<
        string,
        Record<string, string>
      >
    )[":root"];
    for (const key of ["moment", "moment-temp", "calm"]) {
      expect(rootVars[`--lh-veil-${key}`]).toMatch(/^rgba\(/);
    }
    for (const id of [
      "vuong-quoc-mau",
      "phao-dai-mien-dich",
      "me-cung-trai-tim",
      "cua-ai-cuoi",
      "kho-bau",
      "bien-huyet-tuong",
    ]) {
      expect(rootVars[`--lh-scene-sky-${id}`]).toMatch(/^#[0-9A-F]{6}$/);
    }
    expect(rootVars["--lh-hud-offset"]).toBe("72px");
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

  it("emits race clock, video and quest board CSS tokens per plan §2.2", () => {
    const rootVars = (
      createAppTheme().components?.MuiCssBaseline?.styleOverrides as Record<
        string,
        Record<string, string>
      >
    )[":root"];
    expect(rootVars["--lh-action-soft"]).toBe("#EEF5F0");
    expect(rootVars["--lh-action-soft-border"]).toBe("#B5D6C4");
    expect(rootVars["--lh-blood-soft"]).toBe("#FBEEE9");
    expect(rootVars["--lh-blood-ring"]).toBe("#EFB4A0");
    expect(rootVars["--lh-blood-shadow"]).toBe("#732715");
    expect(rootVars["--lh-blood-bright"]).toBe("#DD6A47");
    expect(rootVars["--lh-blood-rgb"]).toBe("185,62,34");
    expect(rootVars["--lh-relic-gold-soft"]).toBe("#FBF4E4");
    expect(rootVars["--lh-relic-gold-text"]).toBe("#82591D");
    expect(rootVars["--lh-quest-done"]).toBe("#23814B");
    expect(rootVars["--lh-quest-done-soft"]).toBe("#E9F6EE");
    expect(rootVars["--lh-quest-done-ring"]).toBe("#A8DCBE");
    expect(rootVars["--lh-on-media"]).toBe("#FFFFFF");
    expect(rootVars["--lh-on-media-eyebrow"]).toBe("#F7D9CE");
    expect(rootVars["--lh-on-media-chip-bg"]).toBe("rgba(255,255,255,0.14)");
    expect(rootVars["--lh-on-media-chip-border"]).toBe("rgba(255,255,255,0.3)");
    expect(rootVars["--lh-on-media-outline"]).toBe("rgba(255,255,255,0.7)");
    expect(rootVars["--lh-on-media-strong"]).toBe("rgba(255,255,255,0.92)");
    expect(rootVars["--lh-scrim-banner"]).toContain("linear-gradient(90deg");
    expect(rootVars["--lh-scrim-banner-mobile"]).toContain("linear-gradient(0deg");
    expect(rootVars["--lh-scrim-endcard"]).toContain("radial-gradient(ellipse at center");
  });
});

describe("new icons accessibility", () => {
  const icons = [
    { name: "PlayIcon", Component: PlayIcon },
    { name: "PauseIcon", Component: PauseIcon },
    { name: "Rewind10Icon", Component: Rewind10Icon },
    { name: "RestartIcon", Component: RestartIcon },
    { name: "ReplayIcon", Component: ReplayIcon },
    { name: "LockIcon", Component: LockIcon },
    { name: "CheckIcon", Component: CheckIcon },
    { name: "ClockIcon", Component: ClockIcon },
  ];

  icons.forEach(({ name, Component }) => {
    it(`${name} renders aria-hidden when no title is provided`, () => {
      const { container } = renderWithProviders(React.createElement(Component));
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).not.toHaveAttribute("role", "img");
    });

    it(`${name} renders role="img" when title is provided`, () => {
      const { container, getByText } = renderWithProviders(
        React.createElement(Component, { title: `Tiêu đề ${name}` }),
      );
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("role", "img");
      expect(svg).not.toHaveAttribute("aria-hidden");
      expect(getByText(`Tiêu đề ${name}`).tagName.toLowerCase()).toBe("title");
    });
  });
});
