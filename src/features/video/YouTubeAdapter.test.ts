// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadYouTubeApi } from "./loadYouTubeApi";
import type { YTNamespace, YTPlayerEvent, YTPlayerOptions } from "./loadYouTubeApi";
import { createYouTubeAdapter } from "./YouTubeAdapter";

function fakeYT() {
  const created: { options: YTPlayerOptions; el: HTMLElement }[] = [];
  const player = {
    playVideo: vi.fn(),
    pauseVideo: vi.fn(),
    seekTo: vi.fn(),
    getCurrentTime: vi.fn(() => 12),
    getDuration: vi.fn(() => 100),
    getPlayerState: vi.fn(() => -1),
    destroy: vi.fn(),
  };
  const Player = vi.fn(function (el: HTMLElement | string, options: YTPlayerOptions) {
    created.push({ options, el: el as HTMLElement });
    return player;
  });
  const yt = { Player } as unknown as YTNamespace;
  const ev = (data: number) => ({ target: player, data }) as unknown as YTPlayerEvent;
  return { yt, created, player, ev };
}

describe("loadYouTubeApi", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    delete window.YT;
    delete window.onYouTubeIframeAPIReady;
    document.getElementById("yt-iframe-api")?.remove();
  });
  afterEach(() => vi.useRealTimers());

  it("rejects after the timeout when the API never reports ready, then allows a retry", async () => {
    const p = loadYouTubeApi(1000);
    const caught = p.catch((e: Error) => e);
    await vi.advanceTimersByTimeAsync(1000);
    expect(await caught).toBeInstanceOf(Error);
    const retry = loadYouTubeApi(1000);
    expect(retry).not.toBe(p);
    const caught2 = retry.catch(() => "x");
    await vi.advanceTimersByTimeAsync(1000);
    await caught2;
  });

  it("resolves once onYouTubeIframeAPIReady fires and shares one script and promise", async () => {
    const p1 = loadYouTubeApi();
    const p2 = loadYouTubeApi();
    expect(p2).toBe(p1);
    expect(document.querySelectorAll("#yt-iframe-api")).toHaveLength(1);
    const { yt } = fakeYT();
    window.YT = yt;
    window.onYouTubeIframeAPIReady?.();
    await expect(p1).resolves.toBe(yt);
  });

  it("rejects when the script errors", async () => {
    // The previous test left a resolved shared promise; start from a clean module state.
    vi.resetModules();
    const fresh = await import("./loadYouTubeApi");
    delete window.YT;
    const p = fresh.loadYouTubeApi();
    const caught = p.catch((e: Error) => e);
    (document.getElementById("yt-iframe-api") as HTMLScriptElement).onerror?.(new Event("error"));
    expect(await caught).toBeInstanceOf(Error);
  });
});

describe("createYouTubeAdapter", () => {
  async function build(mode: "first" | "review") {
    const f = fakeYT();
    const host = document.createElement("div");
    const pending = createYouTubeAdapter(host, "abc", mode, async () => f.yt);
    await vi.waitFor(() => expect(f.created).toHaveLength(1));
    return { ...f, host, pending };
  }

  it("first mode uses the nocookie host and locked-down playerVars", async () => {
    const { created } = await build("first");
    expect(created[0].options.host).toBe("https://www.youtube-nocookie.com");
    expect(created[0].options.videoId).toBe("abc");
    expect(created[0].options.playerVars).toEqual({
      controls: 0,
      disablekb: 1,
      rel: 0,
      playsinline: 1,
    });
  });

  it("review mode turns native controls on", async () => {
    const { created } = await build("review");
    expect(created[0].options.playerVars).toMatchObject({ controls: 1, rel: 0, playsinline: 1 });
  });

  it("drives the player and maps ENDED (0) to onEnded", async () => {
    const { created, pending, player, ev } = await build("first");
    created[0].options.events?.onReady?.(ev(-1));
    const a = await pending;
    const ended = vi.fn();
    const state = vi.fn();
    a.onEnded(ended);
    a.onStateChange(state);
    a.play();
    a.pause();
    a.seekTo(5);
    expect(player.playVideo).toHaveBeenCalled();
    expect(player.pauseVideo).toHaveBeenCalled();
    expect(player.seekTo).toHaveBeenCalledWith(5, true);
    expect(a.currentTime()).toBe(12);
    created[0].options.events?.onStateChange?.(ev(1));
    expect(a.isPlaying()).toBe(true);
    expect(ended).not.toHaveBeenCalled();
    created[0].options.events?.onStateChange?.(ev(0));
    expect(a.isPlaying()).toBe(false);
    expect(ended).toHaveBeenCalledTimes(1);
    expect(state).toHaveBeenCalledTimes(2);
  });

  it("rejects when the player errors before ready, and reports later errors via onError", async () => {
    const early = await build("first");
    const caught = early.pending.catch((e: Error) => e);
    early.created[0].options.events?.onError?.(early.ev(2));
    expect(await caught).toBeInstanceOf(Error);

    const late = await build("first");
    late.created[0].options.events?.onReady?.(late.ev(-1));
    const a = await late.pending;
    const onError = vi.fn();
    a.onError?.(onError);
    late.created[0].options.events?.onError?.(late.ev(150));
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("rejects when the API fails to load", async () => {
    const host = document.createElement("div");
    await expect(
      createYouTubeAdapter(host, "abc", "first", () => Promise.reject(new Error("offline"))),
    ).rejects.toThrow("offline");
    expect(host.children).toHaveLength(0);
  });

  it("rejects and destroys the player when onReady never fires", async () => {
    vi.useFakeTimers();
    try {
      const f = fakeYT();
      const host = document.createElement("div");
      const pending = createYouTubeAdapter(host, "abc", "first", async () => f.yt, 1000);
      const caught = pending.catch((e: Error) => e);
      await vi.advanceTimersByTimeAsync(1000);
      expect(await caught).toBeInstanceOf(Error);
      expect(f.player.destroy).toHaveBeenCalled();
      expect(host.children).toHaveLength(0);
    } finally {
      vi.useRealTimers();
    }
  });
});
