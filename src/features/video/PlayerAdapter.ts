/** Minimal playback surface shared by the mp4 element and (Task 19) the YouTube player. */
export interface PlayerAdapter {
  play(): void;
  pause(): void;
  seekTo(sec: number): void;
  currentTime(): number;
  isPlaying(): boolean;
  onEnded(cb: () => void): () => void;
  onStateChange(cb: () => void): () => void;
  destroy(): void;
}

export type PlayerAdapterFactory = (video: HTMLVideoElement) => PlayerAdapter;
