export const MAP_SEEN_KEY = "heart_quest_map_seen";

function defaultStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function loadMapSeen(storage?: Pick<Storage, "getItem"> | null): number | null {
  try {
    const s = storage === undefined ? defaultStorage() : storage;
    if (!s) return null;
    const raw = s.getItem(MAP_SEEN_KEY);
    if (raw === null || raw === undefined || raw.trim() === "") return null;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 5) return null;
    return n;
  } catch {
    return null;
  }
}

export function saveMapSeen(storage: Pick<Storage, "setItem"> | null | undefined, n: number): void {
  try {
    if (!Number.isInteger(n) || n < 0 || n > 5) return;
    const s = storage === undefined ? defaultStorage() : storage;
    s?.setItem(MAP_SEEN_KEY, String(n));
  } catch {
    /* storage blocked or full: ignore */
  }
}
