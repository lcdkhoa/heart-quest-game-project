import { usePathname } from "next/navigation";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyProgress, type Progress } from "@/domain/progress";
import { MemoryProgressRepository } from "@/storage/MemoryProgressRepository";
import type { ProgressRepository } from "@/storage/ProgressRepository";
import { ProgressProvider } from "@/storage/ProgressProvider";
import { renderWithProviders, screen, waitFor } from "../../../test/render";
import { withAllCleared, withChapter1Cleared, withPlayer } from "../shell/shellTestUtils";
import SceneBackdrop from "./SceneBackdrop";

const WATCHED = "2026-10-20T08:00:00.000Z";
/** Player who watched chapter 1's video, so its brief and levels are open. */
const withVideoWatched = (): Progress => ({
  ...withPlayer(),
  chapters: {
    ...withPlayer().chapters,
    "vuong-quoc-mau": { videoWatchedAt: WATCHED, levels: {}, clearedAt: null },
  },
});
/** `next/image` rewrites `src` under the test config (no `unoptimized`); compare the decoded URL. */
const srcOf = (img: Element) => decodeURIComponent(img.getAttribute("src") ?? "");

const root = () => screen.getByTestId("scene-backdrop");
const images = () => root().querySelectorAll("img");
const layers = () => Array.from(root().querySelectorAll("[data-scene-layer]"));

function ui(repo: ProgressRepository) {
  return (
    <ProgressProvider repo={repo}>
      <SceneBackdrop />
    </ProgressProvider>
  );
}

async function renderAt(path: string, progress: Progress | null) {
  vi.mocked(usePathname).mockReturnValue(path);
  const repo = new MemoryProgressRepository();
  if (progress) await repo.save(progress);
  const view = renderWithProviders(ui(repo));
  // `load` resolves in a microtask; wait until the store is ready by letting it settle.
  await act(async () => {});
  return {
    ...view,
    goTo: (next: string) => {
      vi.mocked(usePathname).mockReturnValue(next);
      view.rerender(ui(repo));
    },
  };
}

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: matches && query.includes("prefers-reduced-motion"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

describe("SceneBackdrop", () => {
  beforeEach(() => mockReducedMotion(false));
  afterEach(() => {
    vi.useRealTimers();
    vi.mocked(usePathname).mockReturnValue("/");
  });

  it("is a decorative, print-hidden, fixed layer", async () => {
    await renderAt("/vuong-quoc-mau", withPlayer());
    expect(root()).toHaveAttribute("aria-hidden", "true");
    expect(root()).toHaveClass("no-print");
    expect(root()).toHaveStyle({ position: "fixed" });
    expect(root().querySelector("img")).toHaveAttribute("alt", "");
  });

  it("renders the scene of an allowed route", async () => {
    await renderAt("/vuong-quoc-mau", withPlayer());
    expect(root()).toHaveAttribute("data-scene", "vuong-quoc-mau");
    expect(root()).toHaveAttribute("data-veil", "moment");
    expect(images()).toHaveLength(1);
    expect(srcOf(images()[0])).toContain("/images/scenes/vuong-quoc-mau-ngang.webp");
  });

  it("uses the calm veil on level routes", async () => {
    await renderAt("/vuong-quoc-mau/nhiem-vu-1", withVideoWatched());
    expect(root()).toHaveAttribute("data-veil", "calm");
  });

  it.each(["/", "/giay-chung-nhan", "/khong-co-trang-nay", "/vuong-quoc-mau/nhiem-vu-99"])(
    "has no scene and no image on %s",
    async (path) => {
      await renderAt(
        path,
        withAllCleared({ ...withPlayer(), certificateIssuedAt: "2026-10-20T08:00:00.000Z" }),
      );
      expect(root()).toHaveAttribute("data-scene", "none");
      expect(images()).toHaveLength(0);
    },
  );

  it("has no image before the progress store is ready", async () => {
    vi.mocked(usePathname).mockReturnValue("/ban-do");
    const hanging: ProgressRepository = {
      persistent: true,
      load: () => new Promise(() => {}),
      save: async () => {},
      reset: async () => {},
    };
    renderWithProviders(ui(hanging));
    await act(async () => {});
    expect(root()).toHaveAttribute("data-scene", "none");
    expect(images()).toHaveLength(0);
  });

  it.each([
    ["no player", "/vuong-quoc-mau", emptyProgress()],
    ["locked chapter 2", "/phao-dai-mien-dich", withPlayer()],
    ["locked chapter 3 level", "/me-cung-trai-tim/nhiem-vu-1", withChapter1Cleared(withPlayer())],
    ["gate before the chapters are cleared", "/cua-ai-cuoi", withChapter1Cleared(withPlayer())],
    ["treasure before the gate", "/kho-bau", withAllCleared(withPlayer())],
    ["brief before the video", "/vuong-quoc-mau/nhiem-vu", withPlayer()],
  ])("never requests the art when access is denied: %s", async (_label, path, progress) => {
    await renderAt(path, progress);
    expect(root()).toHaveAttribute("data-scene", "none");
    expect(images()).toHaveLength(0);
  });

  it("shows the real map art unblurred under the normal veil", async () => {
    await renderAt("/ban-do", withPlayer());
    expect(root()).toHaveAttribute("data-scene", "bien-huyet-tuong");
    expect(srcOf(images()[0])).toContain("/images/scenes/bien-huyet-tuong-ngang.webp");
    expect(images()[0]).not.toHaveStyle({ filter: "blur(10px) saturate(1.08)" });
    expect(screen.getByTestId("scene-veil")).toHaveStyle({
      backgroundColor: "var(--lh-veil-moment)",
    });
  });

  it("offers the scene's own portrait art through a phone <source>", async () => {
    await renderAt("/vuong-quoc-mau", withPlayer());
    const source = root().querySelector("picture source")!;
    expect(source.getAttribute("media")).toBe("(max-width: 700px)");
    expect(decodeURIComponent(source.getAttribute("srcset") ?? "")).toContain(
      "/images/scenes/vuong-quoc-mau-doc.webp",
    );
  });

  it("does not blur painted art", async () => {
    await renderAt("/vuong-quoc-mau", withPlayer());
    expect(images()[0]).not.toHaveStyle({ filter: "blur(10px) saturate(1.08)" });
    expect(screen.getByTestId("scene-veil")).toHaveStyle({
      backgroundColor: "var(--lh-veil-moment)",
    });
  });

  it("keeps the old layer under the new one for 320 ms after a scene change", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const view = await renderAt("/vuong-quoc-mau", withChapter1Cleared(withPlayer()));
    view.goTo("/phao-dai-mien-dich");
    expect(layers().map((l) => l.getAttribute("data-scene-layer"))).toEqual([
      "vuong-quoc-mau",
      "phao-dai-mien-dich",
    ]);
    act(() => {
      vi.advanceTimersByTime(319);
    });
    expect(layers()).toHaveLength(2);
    act(() => {
      vi.advanceTimersByTime(2);
    });
    await waitFor(() =>
      expect(layers().map((l) => l.getAttribute("data-scene-layer"))).toEqual([
        "phao-dai-mien-dich",
      ]),
    );
  });

  it("does not fade when the scene stays the same (brief to level)", async () => {
    const view = await renderAt("/vuong-quoc-mau/nhiem-vu", withVideoWatched());
    view.goTo("/vuong-quoc-mau/nhiem-vu-1");
    expect(layers()).toHaveLength(1);
    expect(root()).toHaveAttribute("data-veil", "calm");
  });

  it("fades the last scene out when the next route has none", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const view = await renderAt("/vuong-quoc-mau", withPlayer());
    view.goTo("/giay-chung-nhan");
    expect(root()).toHaveAttribute("data-scene", "none");
    expect(layers()).toHaveLength(1);
    expect(layers()[0]).toHaveStyle({ opacity: "0" });
    act(() => {
      vi.advanceTimersByTime(321);
    });
    await waitFor(() => expect(layers()).toHaveLength(0));
  });

  it("swaps scenes at once under prefers-reduced-motion", async () => {
    mockReducedMotion(true);
    const view = await renderAt("/vuong-quoc-mau", withChapter1Cleared(withPlayer()));
    view.goTo("/phao-dai-mien-dich");
    expect(layers().map((l) => l.getAttribute("data-scene-layer"))).toEqual(["phao-dai-mien-dich"]);
  });
});
