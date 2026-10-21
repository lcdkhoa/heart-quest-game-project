import { loadYouTubeApi } from "./loadYouTubeApi";
import type { YTNamespace, YTPlayer } from "./loadYouTubeApi";
import type { PlayerAdapter } from "./PlayerAdapter";

/** YT.PlayerState values (numeric so the adapter does not depend on the live namespace). */
const ENDED = 0;
const PLAYING = 1;

const HOST = "https://www.youtube-nocookie.com";

export type YouTubeMode = "first" | "review";

class YouTubeAdapter implements PlayerAdapter {
  private playing = false;
  private ended = new Set<() => void>();
  private state = new Set<() => void>();
  private errors = new Set<() => void>();
  player!: YTPlayer;

  constructor(private readonly target: HTMLElement) {}

  handleState(code: number): void {
    this.playing = code === PLAYING;
    for (const cb of [...this.state]) cb();
    if (code === ENDED) for (const cb of [...this.ended]) cb();
  }
  handleError(): void {
    for (const cb of [...this.errors]) cb();
  }

  play(): void {
    this.player.playVideo();
  }
  pause(): void {
    this.player.pauseVideo();
  }
  seekTo(sec: number): void {
    this.player.seekTo(sec, true);
  }
  currentTime(): number {
    return this.player.getCurrentTime() || 0;
  }
  duration(): number {
    return this.player.getDuration() || 0;
  }
  isPlaying(): boolean {
    return this.playing;
  }
  onEnded(cb: () => void): () => void {
    this.ended.add(cb);
    return () => this.ended.delete(cb);
  }
  onStateChange(cb: () => void): () => void {
    this.state.add(cb);
    return () => this.state.delete(cb);
  }
  onError(cb: () => void): () => void {
    this.errors.add(cb);
    return () => this.errors.delete(cb);
  }
  destroy(): void {
    this.ended.clear();
    this.state.clear();
    this.errors.clear();
    try {
      this.player.destroy();
    } catch {
      // The iframe may already be gone.
    }
    this.target.remove();
  }
}

/**
 * Builds a YouTube player inside `host` (React keeps owning `host`; the player replaces a child element
 * it creates). Resolves once the player is ready; rejects when the API fails to load or the player errors
 * before becoming ready. Later player errors go to `onError`.
 */
export async function createYouTubeAdapter(
  host: HTMLElement,
  videoId: string,
  mode: YouTubeMode,
  load: () => Promise<YTNamespace> = loadYouTubeApi,
  readyTimeoutMs = 8000,
): Promise<PlayerAdapter> {
  const yt = await load();
  const target = document.createElement("div");
  host.appendChild(target);
  const adapter = new YouTubeAdapter(target);
  return new Promise<PlayerAdapter>((resolve, reject) => {
    let ready = false;
    // A blocked or stalled embed never fires onReady/onError; give up so the caller can fall back.
    const timer = setTimeout(() => {
      if (ready) return;
      adapter.destroy();
      reject(new Error("YouTube player timed out"));
    }, readyTimeoutMs);
    adapter.player = new yt.Player(target, {
      host: HOST,
      videoId,
      width: "100%",
      height: "100%",
      playerVars: {
        controls: mode === "first" ? 0 : 1,
        ...(mode === "first" ? { disablekb: 1 } : {}),
        rel: 0,
        playsinline: 1,
      },
      events: {
        onReady: (e) => {
          adapter.player = e.target;
          if (ready) return;
          ready = true;
          clearTimeout(timer);
          resolve(adapter);
        },
        onStateChange: (e) => adapter.handleState(e.data),
        onError: () => {
          if (ready) adapter.handleError();
          else {
            clearTimeout(timer);
            adapter.destroy();
            reject(new Error("YouTube player error"));
          }
        },
      },
    });
  });
}
