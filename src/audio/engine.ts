/**
 * WebAudio engine ported from baseline `_baseline/index.html` (idx:61-65).
 * Every function is a no-op when WebAudio is unavailable (SSR, jsdom, old browsers).
 */

export type Sfx = "success" | "error" | "tap" | "fanfare";

/** Background loop notes (idx:39); 0 is a rest. One note per MUSIC_STEP_MS. */
const NOTES = [440, 523, 659, 784, 659, 587, 523, 440, 392, 494, 587, 698, 587, 494, 440, 0];
const MUSIC_STEP_MS = 340;

type Ctor = typeof AudioContext;
let ctx: AudioContext | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let beat = 0;

/** Lazily created on the first call (must come from a user gesture); resumed if suspended. */
function getContext(): AudioContext | null {
  try {
    if (!ctx) {
      if (typeof window === "undefined") return null;
      const w = window as unknown as { AudioContext?: Ctor; webkitAudioContext?: Ctor };
      const C = w.AudioContext ?? w.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

/** Call from a click handler so the context is created/resumed inside a user gesture. */
export function unlockAudio(): void {
  getContext();
}

function beep(freq: number, dur = 0.18, vol = 0.05, type: OscillatorType = "triangle", offset = 0) {
  const a = getContext();
  if (!a) return;
  try {
    const t = a.currentTime + offset;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  } catch {
    /* audio failure must never break gameplay */
  }
}

/**
 * Sfx values:
 * - success: baseline successTone (523/659/784/1046 Hz, 0.23 s, vol 0.068, 0.14 s apart)
 * - error:   baseline badTone (240 Hz then 190 Hz, sine, vol 0.05)
 * - tap:     single 660 Hz triangle beep, 0.08 s
 * - fanfare: successTone extended with 1319 Hz, longer (0.3 s) and louder (vol 0.085)
 */
export function playSfx(s: Sfx): void {
  switch (s) {
    case "success":
      [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.23, 0.068, "triangle", i * 0.14));
      break;
    case "error":
      beep(240, 0.2, 0.05, "sine");
      beep(190, 0.21, 0.05, "sine", 0.16);
      break;
    case "tap":
      beep(660, 0.08, 0.05, "triangle");
      break;
    case "fanfare":
      [523, 659, 784, 1046, 1319].forEach((f, i) => beep(f, 0.3, 0.085, "triangle", i * 0.14));
      break;
  }
}

export function stopMusic(): void {
  if (timer) clearInterval(timer);
  timer = null;
}

export function startMusic(): void {
  stopMusic();
  if (!getContext()) return;
  timer = setInterval(() => {
    const n = NOTES[beat % NOTES.length];
    beat++;
    // A suspended context (e.g. after reload, before a gesture) queues notes and bursts on resume.
    if (!ctx || ctx.state !== "running") return;
    if (n) beep(n, 0.24, 0.022, "sine");
  }, MUSIC_STEP_MS);
}
