import type { PlayerAdapter } from "./PlayerAdapter";

/** Test double: jsdom cannot play media, so tests drive the player through this. */
export class FakePlayerAdapter implements PlayerAdapter {
  time = 0;
  playing = false;
  destroyed = false;
  readonly seeks: number[] = [];
  private ended = new Set<() => void>();
  private state = new Set<() => void>();

  play(): void {
    this.playing = true;
    this.emitState();
  }
  pause(): void {
    this.playing = false;
    this.emitState();
  }
  seekTo(sec: number): void {
    this.seeks.push(sec);
    this.time = sec;
  }
  currentTime(): number {
    return this.time;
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
  destroy(): void {
    this.destroyed = true;
  }

  /** Simulate the video reaching its end. */
  finish(): void {
    this.playing = false;
    this.emitState();
    for (const cb of [...this.ended]) cb();
  }
  private emitState(): void {
    for (const cb of [...this.state]) cb();
  }
}
