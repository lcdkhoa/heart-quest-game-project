import { describe, expect, it } from "vitest";
import { MAP_SEEN_KEY, loadMapSeen, saveMapSeen } from "./mapSeen";

describe("mapSeen storage", () => {
  it("uses the exact key heart_quest_map_seen", () => {
    expect(MAP_SEEN_KEY).toBe("heart_quest_map_seen");
  });

  it("loads valid integers 0..5", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    };

    for (let i = 0; i <= 5; i++) {
      store.set(MAP_SEEN_KEY, String(i));
      expect(loadMapSeen(storage)).toBe(i);
    }
  });

  it("returns null when storage is null or key does not exist", () => {
    expect(loadMapSeen(null)).toBeNull();

    const empty = { getItem: () => null };
    expect(loadMapSeen(empty)).toBeNull();
  });

  it("returns null for corrupted or out-of-range values", () => {
    const check = (val: string) => {
      const storage = { getItem: () => val };
      return loadMapSeen(storage);
    };

    expect(check("abc")).toBeNull();
    expect(check("-1")).toBeNull();
    expect(check("6")).toBeNull();
    expect(check("7")).toBeNull();
    expect(check("2.5")).toBeNull();
    expect(check("{}")).toBeNull();
    expect(check("")).toBeNull();
  });

  it("swallows errors if storage.getItem throws", () => {
    const throwing = {
      getItem: () => {
        throw new Error("QuotaExceeded / SecurityError");
      },
    };
    expect(loadMapSeen(throwing)).toBeNull();
  });

  it("saves valid integers and swallows errors if setItem throws", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    };

    saveMapSeen(storage, 3);
    expect(store.get(MAP_SEEN_KEY)).toBe("3");

    // Invalid numbers should not overwrite
    saveMapSeen(storage, -1);
    expect(store.get(MAP_SEEN_KEY)).toBe("3");

    saveMapSeen(storage, 7);
    expect(store.get(MAP_SEEN_KEY)).toBe("3");

    // Throwing storage
    const throwingSet = {
      setItem: () => {
        throw new Error("SecurityError");
      },
    };
    expect(() => saveMapSeen(throwingSet, 2)).not.toThrow();
  });
});
