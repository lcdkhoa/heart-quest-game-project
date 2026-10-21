import type { PlayerAdapter } from "./PlayerAdapter";

/** Wraps an HTMLVideoElement; the element stays owned by React. */
export class Mp4Adapter implements PlayerAdapter {
  constructor(private readonly video: HTMLVideoElement) {}

  play(): void {
    // Autoplay/permission rejections are not actionable; the state events tell the UI what happened.
    void this.video.play()?.catch(() => {});
  }
  pause(): void {
    this.video.pause();
  }
  seekTo(sec: number): void {
    this.video.currentTime = sec;
  }
  currentTime(): number {
    return this.video.currentTime;
  }
  duration(): number {
    return Number.isFinite(this.video.duration) ? this.video.duration : 0;
  }
  isPlaying(): boolean {
    return !this.video.paused && !this.video.ended;
  }
  onEnded(cb: () => void): () => void {
    return this.listen(["ended"], cb);
  }
  onStateChange(cb: () => void): () => void {
    return this.listen(["play", "pause", "ended"], cb);
  }
  destroy(): void {
    this.video.pause();
  }

  private listen(events: string[], cb: () => void): () => void {
    for (const e of events) this.video.addEventListener(e, cb);
    return () => {
      for (const e of events) this.video.removeEventListener(e, cb);
    };
  }
}
