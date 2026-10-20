export const AUDIO_KEY = "heart_quest_audio";

export interface AudioSettings {
  music: boolean;
  sfx: boolean;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = { music: false, sfx: true };

function defaultStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function loadAudioSettings(storage?: Pick<Storage, "getItem">): AudioSettings {
  try {
    const s = storage ?? defaultStorage();
    const raw = s?.getItem(AUDIO_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return { ...DEFAULT_AUDIO_SETTINGS };
    const { music, sfx } = parsed as Record<string, unknown>;
    return {
      music: typeof music === "boolean" ? music : DEFAULT_AUDIO_SETTINGS.music,
      sfx: typeof sfx === "boolean" ? sfx : DEFAULT_AUDIO_SETTINGS.sfx,
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

export function saveAudioSettings(s: AudioSettings, storage?: Pick<Storage, "setItem">): void {
  try {
    (storage ?? defaultStorage())?.setItem(AUDIO_KEY, JSON.stringify(s));
  } catch {
    /* storage blocked or full: settings stay in memory only */
  }
}
