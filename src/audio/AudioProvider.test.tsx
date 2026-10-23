import { beforeEach, describe, expect, it } from "vitest";
import { renderWithProviders, screen, userEvent } from "../../test/render";
import { AudioProvider, AudioToggles, useAudio, useMusicScene } from "./AudioProvider";
import { AUDIO_KEY } from "./settings";

beforeEach(() => localStorage.clear());

function Probe() {
  const { music, sfx } = useAudio();
  return <output data-testid="state">{`${music}/${sfx}`}</output>;
}

function Scene() {
  useMusicScene();
  return null;
}

describe("AudioProvider", () => {
  it("toggles music via a fixed-label switch and persists", async () => {
    renderWithProviders(
      <AudioProvider>
        <AudioToggles />
        <Probe />
        <Scene />
      </AudioProvider>,
    );
    const music = screen.getByRole("button", { name: "Nhạc" });
    expect(music).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(music);
    expect(screen.getByRole("button", { name: "Nhạc" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("state").textContent).toBe("true/true");
    expect(JSON.parse(localStorage.getItem(AUDIO_KEY) ?? "{}")).toEqual({
      music: true,
      sfx: true,
    });
  });

  it("toggles sfx and persists", async () => {
    renderWithProviders(
      <AudioProvider>
        <AudioToggles />
      </AudioProvider>,
    );
    expect(screen.getByRole("group", { name: "Âm thanh" })).toBeInTheDocument();
    const sfx = screen.getByRole("button", { name: "Hiệu ứng" });
    expect(sfx).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(sfx);
    expect(screen.getByRole("button", { name: "Hiệu ứng" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(JSON.parse(localStorage.getItem(AUDIO_KEY) ?? "{}").sfx).toBe(false);
  });

  it("restores saved settings", () => {
    localStorage.setItem(AUDIO_KEY, JSON.stringify({ music: true, sfx: false }));
    renderWithProviders(
      <AudioProvider>
        <Probe />
      </AudioProvider>,
    );
    expect(screen.getByTestId("state").textContent).toBe("true/false");
  });
});
