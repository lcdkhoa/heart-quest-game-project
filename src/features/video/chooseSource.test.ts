import { describe, expect, it } from "vitest";
import { chooseSource } from "./chooseSource";

describe("chooseSource", () => {
  it("falls back to mp4 without a youtube id", () => {
    expect(chooseSource({ youtubeId: null, online: true, youtubeFailed: false })).toBe("mp4");
  });
  it("falls back to mp4 when offline", () => {
    expect(chooseSource({ youtubeId: "abc", online: false, youtubeFailed: false })).toBe("mp4");
  });
  it("falls back to mp4 when youtube failed", () => {
    expect(chooseSource({ youtubeId: "abc", online: true, youtubeFailed: true })).toBe("mp4");
  });
  it("uses youtube when available", () => {
    expect(chooseSource({ youtubeId: "abc", online: true, youtubeFailed: false })).toBe("youtube");
  });
});
