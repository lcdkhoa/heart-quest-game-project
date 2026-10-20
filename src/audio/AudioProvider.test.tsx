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
  it("toggles music, relabels the button and persists", async () => {
    renderWithProviders(
      <AudioProvider>
        <AudioToggles />
        <Probe />
        <Scene />
      </AudioProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: /Bật nhạc/ }));
    expect(screen.getByRole("button", { name: /Tắt nhạc/ })).toBeTruthy();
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
    await userEvent.click(screen.getByRole("button", { name: /Tắt hiệu ứng/ }));
    expect(screen.getByRole("button", { name: /Bật hiệu ứng/ })).toBeTruthy();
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
