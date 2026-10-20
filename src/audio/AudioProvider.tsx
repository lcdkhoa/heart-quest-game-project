"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import ModernButton from "@/components/ModernButton";
import { playSfx, startMusic, stopMusic, unlockAudio, type Sfx } from "./engine";
import {
  DEFAULT_AUDIO_SETTINGS,
  loadAudioSettings,
  saveAudioSettings,
  type AudioSettings,
} from "./settings";

export type { Sfx } from "./engine";

interface AudioApi extends AudioSettings {
  toggleMusic(): void;
  toggleSfx(): void;
  play(s: Sfx): void;
}

interface Snapshot extends AudioSettings {
  scenes: number;
}

interface AudioContextValue {
  api: AudioApi;
  registerScene(): () => void;
}

const SERVER_SNAPSHOT: Snapshot = { ...DEFAULT_AUDIO_SETTINGS, scenes: 0 };

/** Small per-provider store so settings hydrate from localStorage without a hydration mismatch. */
function createStore() {
  let snap: Snapshot | null = null;
  const listeners = new Set<() => void>();
  const get = (): Snapshot => (snap ??= { ...loadAudioSettings(), scenes: 0 });
  return {
    subscribe(l: () => void) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    getSnapshot: get,
    update(patch: (s: Snapshot) => Snapshot) {
      snap = patch(get());
      listeners.forEach((l) => l());
    },
  };
}

const Ctx = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createStore);
  const snap = useSyncExternalStore(store.subscribe, store.getSnapshot, () => SERVER_SNAPSHOT);
  const { music, sfx, scenes } = snap;

  const toggle = useCallback(
    (key: "music" | "sfx") => {
      unlockAudio();
      store.update((s) => ({ ...s, [key]: !s[key] }));
      const s = store.getSnapshot();
      saveAudioSettings({ music: s.music, sfx: s.sfx });
    },
    [store],
  );
  const toggleMusic = useCallback(() => toggle("music"), [toggle]);
  const toggleSfx = useCallback(() => toggle("sfx"), [toggle]);

  const play = useCallback(
    (s: Sfx) => {
      if (store.getSnapshot().sfx) playSfx(s);
    },
    [store],
  );

  const registerScene = useCallback(() => {
    store.update((s) => ({ ...s, scenes: s.scenes + 1 }));
    return () => store.update((s) => ({ ...s, scenes: s.scenes - 1 }));
  }, [store]);

  // Loop plays only while enabled, a scene is mounted and the tab is visible.
  const wantMusic = music && scenes > 0;
  useEffect(() => {
    if (!wantMusic) return;
    const sync = () => (document.hidden ? stopMusic() : startMusic());
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      stopMusic();
    };
  }, [wantMusic]);

  const value = useMemo<AudioContextValue>(
    () => ({ api: { music, sfx, toggleMusic, toggleSfx, play }, registerScene }),
    [music, sfx, toggleMusic, toggleSfx, play, registerScene],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function useCtx(): AudioContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAudio must be used inside <AudioProvider>");
  return v;
}

export function useAudio(): AudioApi {
  return useCtx().api;
}

/** Call in the map / reward / treasure pages: music plays only while one is mounted. */
export function useMusicScene(): void {
  const { registerScene } = useCtx();
  useEffect(() => registerScene(), [registerScene]);
}

/** Music + sfx toggle buttons (labels from baseline idx:21/65); reused by the HUD. */
export function AudioToggles() {
  const { music, sfx, toggleMusic, toggleSfx } = useAudio();
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={toggleMusic}>
        {music ? "♫ Tắt nhạc" : "♫ Bật nhạc"}
      </ModernButton>
      <ModernButton buttonVariant="secondary" onClick={toggleSfx}>
        {sfx ? "🔕 Tắt hiệu ứng" : "🔔 Bật hiệu ứng"}
      </ModernButton>
    </>
  );
}
