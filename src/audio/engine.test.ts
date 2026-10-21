// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function installFakeAudio(state: string) {
  const oscillators: unknown[] = [];
  class FakeCtx {
    state = state;
    currentTime = 0;
    destination = {};
    resume = vi.fn(() => Promise.resolve());
    createOscillator = vi.fn(() => {
      const o = {
        type: "",
        frequency: { value: 0 },
        connect: () => ({ connect: () => {} }),
        start: vi.fn(),
        stop: vi.fn(),
      };
      oscillators.push(o);
      return o;
    });
    createGain = vi.fn(() => ({
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: () => {},
    }));
  }
  vi.stubGlobal("AudioContext", FakeCtx);
  (window as unknown as { AudioContext: unknown }).AudioContext = FakeCtx;
  return oscillators;
}

describe("audio engine music loop", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.resetModules();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("does not schedule loop notes while the context is suspended", async () => {
    const oscillators = installFakeAudio("suspended");
    const engine = await import("./engine");
    engine.startMusic();
    vi.advanceTimersByTime(340 * 4);
    expect(oscillators).toHaveLength(0);
    engine.stopMusic();
  });

  it("schedules loop notes while the context is running", async () => {
    const oscillators = installFakeAudio("running");
    const engine = await import("./engine");
    engine.startMusic();
    vi.advanceTimersByTime(340 * 2);
    expect(oscillators.length).toBeGreaterThan(0);
    engine.stopMusic();
  });
});
