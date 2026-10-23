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
import { Box } from "@mui/material";
import { MusicIcon, SparkleIcon } from "@/components/icons";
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

/** Single switch-style toggle of the sound dock: fixed label, icon (slashed when off) and a small track. */
function DockToggle({
  label,
  on,
  onToggle,
  icon,
  showLabel,
}: {
  label: string;
  on: boolean;
  onToggle(): void;
  icon: ReactNode;
  showLabel: boolean;
}) {
  return (
    <Box
      component="button"
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1,
        minHeight: 44, // touch target (quest-stage spec O17); the pill's p: 0.25 keeps the HUD at 64px
        pl: { xs: 1, sm: 1.5 },
        pr: 0.75,
        py: 0.5,
        border: 0,
        borderRadius: 999,
        backgroundColor: "transparent",
        color: on ? "primary.main" : "text.secondary",
        font: "inherit",
        fontSize: "0.85rem",
        fontWeight: 600,
        lineHeight: 1,
        cursor: "pointer",
        "&:hover": { backgroundColor: "var(--lh-action-soft)" },
        "&:focus-visible": { outline: "3px solid", outlineColor: "primary.main", outlineOffset: 2 },
        "@media (prefers-reduced-motion: reduce)": {
          "& .track, & .track::after": { transition: "none" },
        },
      }}
    >
      <Box
        component="span"
        aria-hidden
        sx={{ position: "relative", display: "inline-flex", width: 18, height: 18 }}
      >
        {icon}
        {on ? null : (
          <Box
            component="svg"
            viewBox="0 0 24 24"
            focusable="false"
            sx={{ position: "absolute", inset: 0, width: 18, height: 18 }}
          >
            <path d="M3 3 21 21" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" />
          </Box>
        )}
      </Box>
      {/* Below 560px the text stays as the accessible name only. */}
      <Box
        component="span"
        sx={{
          // visuallyHidden below 560px (name stays accessible), normal text from 560px up;
          // `showLabel` (profile dialog) keeps the text visible at every width.
          ...(showLabel
            ? {}
            : {
                position: "absolute",
                width: "1px",
                height: "1px",
                margin: "-1px",
                overflow: "hidden",
                clip: "rect(0 0 0 0)",
                whiteSpace: "nowrap",
              }),
          "@media (min-width: 560px)": {
            position: "static",
            width: "auto",
            height: "auto",
            margin: 0,
            overflow: "visible",
            clip: "auto",
          },
        }}
      >
        {label}
      </Box>
      <Box
        component="span"
        aria-hidden
        className="track"
        sx={{
          position: "relative",
          flex: "none",
          width: 34,
          height: 20,
          borderRadius: 999,
          backgroundColor: on ? "primary.main" : "divider",
          transition: "background-color 0.2s",
          "&::after": {
            content: '""',
            position: "absolute",
            top: 3,
            left: 3,
            width: 14,
            height: 14,
            borderRadius: "50%",
            backgroundColor: "background.paper",
            boxShadow: "0 1px 2px rgba(0,0,0,0.25)",
            transform: on ? "translateX(14px)" : "none",
            transition: "transform 0.2s",
          },
        }}
      />
    </Box>
  );
}

/** Sound dock: music + sfx switches with fixed labels (state is aria-pressed); reused by the HUD. */
export function AudioToggles({ showLabels = false }: { showLabels?: boolean } = {}) {
  const { music, sfx, toggleMusic, toggleSfx } = useAudio();
  return (
    <Box
      role="group"
      aria-label="Âm thanh"
      sx={{
        display: "inline-flex",
        gap: 0.5,
        p: 0.25,
        borderRadius: 999,
        backgroundColor: "background.paper",
        border: "2px solid",
        borderColor: "divider",
      }}
    >
      <DockToggle
        label="Nhạc"
        on={music}
        onToggle={toggleMusic}
        icon={<MusicIcon size={18} />}
        showLabel={showLabels}
      />
      <DockToggle
        label="Hiệu ứng"
        on={sfx}
        onToggle={toggleSfx}
        icon={<SparkleIcon size={18} />}
        showLabel={showLabels}
      />
    </Box>
  );
}
