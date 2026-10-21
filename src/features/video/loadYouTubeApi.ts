/** The slice of the YouTube IFrame API this app uses. */
export interface YTPlayerEvent {
  target: YTPlayer;
  data: number;
}

export interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  destroy(): void;
}

export interface YTPlayerOptions {
  host?: string;
  videoId: string;
  width?: string | number;
  height?: string | number;
  playerVars?: Record<string, number | string>;
  events?: {
    onReady?: (e: YTPlayerEvent) => void;
    onStateChange?: (e: YTPlayerEvent) => void;
    onError?: (e: YTPlayerEvent) => void;
  };
}

export interface YTNamespace {
  Player: new (el: HTMLElement | string, options: YTPlayerOptions) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const SCRIPT_ID = "yt-iframe-api";
const SCRIPT_SRC = "https://www.youtube.com/iframe_api";

let shared: Promise<YTNamespace> | null = null;

/**
 * Loads the IFrame API once and shares the promise. Rejects on script error or when the API does not
 * report ready within `timeoutMs`; a rejected load is forgotten so a later call may retry.
 */
export function loadYouTubeApi(timeoutMs = 8000): Promise<YTNamespace> {
  if (shared) return shared;
  const attempt = new Promise<YTNamespace>((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("YouTube API needs a browser"));
      return;
    }
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }
    const timer = setTimeout(() => reject(new Error("YouTube API timed out")), timeoutMs);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      clearTimeout(timer);
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube API unavailable"));
    };
    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (script === null) {
      script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onerror = () => {
        clearTimeout(timer);
        script?.remove();
        reject(new Error("YouTube API failed to load"));
      };
      document.head.appendChild(script);
    }
  });
  shared = attempt;
  attempt.catch(() => {
    if (shared === attempt) shared = null;
  });
  return attempt;
}
