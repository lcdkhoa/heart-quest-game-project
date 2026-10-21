/** Minimal playback surface shared by the mp4 element and (Task 19) the YouTube player. */
export interface PlayerAdapter {
  play(): void;
  pause(): void;
  seekTo(sec: number): void;
  currentTime(): number;
  /** Total length in seconds, 0 while unknown. */
  duration(): number;
  isPlaying(): boolean;
  onEnded(cb: () => void): () => void;
  onStateChange(cb: () => void): () => void;
  /** YouTube only: a player error after it became ready (triggers the mp4 fallback). */
  onError?(cb: () => void): () => void;
  destroy(): void;
}

export type PlayerAdapterFactory = (video: HTMLVideoElement) => PlayerAdapter;

/** Builds a YouTube-backed adapter inside a host element; rejects if the player cannot start. */
export type YouTubeAdapterFactory = (
  host: HTMLElement,
  videoId: string,
  mode: "first" | "review",
) => Promise<PlayerAdapter>;
