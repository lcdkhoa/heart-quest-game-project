// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { AUDIO_KEY, loadAudioSettings, saveAudioSettings } from "./settings";

beforeEach(() => localStorage.clear());

describe("audio settings", () => {
  it("defaults to music off, sfx on", () => {
    expect(loadAudioSettings()).toEqual({ music: false, sfx: true });
  });

  it("round-trips saved settings", () => {
    saveAudioSettings({ music: true, sfx: false });
    expect(loadAudioSettings()).toEqual({ music: true, sfx: false });
  });

  it("falls back to defaults on corrupt JSON", () => {
    localStorage.setItem(AUDIO_KEY, "{oops");
    expect(loadAudioSettings()).toEqual({ music: false, sfx: true });
  });

  it("falls back per field when types are wrong", () => {
    localStorage.setItem(AUDIO_KEY, JSON.stringify({ music: "yes", sfx: 0 }));
    expect(loadAudioSettings()).toEqual({ music: false, sfx: true });
  });

  it("survives a storage that throws", () => {
    const boom = {
      getItem(): string | null {
        throw new Error("blocked");
      },
      setItem(): void {
        throw new Error("blocked");
      },
    };
    expect(loadAudioSettings(boom)).toEqual({ music: false, sfx: true });
    expect(() => saveAudioSettings({ music: true, sfx: true }, boom)).not.toThrow();
  });
});
