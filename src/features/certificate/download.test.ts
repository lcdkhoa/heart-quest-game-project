import { afterEach, describe, expect, it, vi } from "vitest";
import { loadCertFonts } from "./download";

describe("loadCertFonts", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("resolves and calls document.fonts.load 3 times with expected font descriptors", async () => {
    const mockLoad = vi.fn().mockResolvedValue([]);
    vi.stubGlobal("document", {
      fonts: {
        load: mockLoad,
      },
    });

    await expect(
      loadCertFonts({ title: "CustomTitle", body: "CustomBody" }),
    ).resolves.toBeUndefined();

    expect(mockLoad).toHaveBeenCalledTimes(3);
    expect(mockLoad).toHaveBeenCalledWith("700 40px CustomTitle");
    expect(mockLoad).toHaveBeenCalledWith("400 30px CustomBody");
    expect(mockLoad).toHaveBeenCalledWith("600 30px CustomBody");
  });

  it("resolves even when document.fonts.load rejects (missing fallback fonts fall back)", async () => {
    const mockLoad = vi
      .fn()
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new Error("Font load failed: Arial not found"))
      .mockResolvedValueOnce([]);

    vi.stubGlobal("document", {
      fonts: {
        load: mockLoad,
      },
    });

    // Must resolve rather than reject
    await expect(
      loadCertFonts({ title: "CustomTitle", body: "CustomBody" }),
    ).resolves.toBeUndefined();
    expect(mockLoad).toHaveBeenCalledTimes(3);
  });

  it("resolves when document.fonts is missing", async () => {
    vi.stubGlobal("document", {});

    await expect(
      loadCertFonts({ title: "CustomTitle", body: "CustomBody" }),
    ).resolves.toBeUndefined();
  });

  it("resolves when document is undefined", async () => {
    vi.stubGlobal("document", undefined);

    await expect(
      loadCertFonts({ title: "CustomTitle", body: "CustomBody" }),
    ).resolves.toBeUndefined();
  });
});
