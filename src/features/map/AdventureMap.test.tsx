import { StrictMode } from "react";
import type { Progress } from "@/domain/progress";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor } from "../../../test/render";
import { MAP_SEEN_KEY } from "./mapSeen";
import AdventureMap from "./AdventureMap";
import {
  renderShell,
  withAllCleared,
  withChapter1Cleared,
  withPlayer,
} from "../shell/shellTestUtils";

// Mock audio
const mockPlay = vi.fn();
vi.mock("@/audio/AudioProvider", () => ({
  useAudio: () => ({
    play: mockPlay,
    music: false,
    sfx: true,
    setMusic: vi.fn(),
    setSfx: vi.fn(),
  }),
  useMusicScene: () => {},
  AudioProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// Mock useReducedMotion
let mockPrefersReducedMotion = false;
vi.mock("@/components/icons/useReducedMotion", () => ({
  useReducedMotion: () => mockPrefersReducedMotion,
}));

describe("AdventureMap", () => {
  beforeEach(() => {
    localStorage.clear();
    mockPlay.mockClear();
    mockPrefersReducedMotion = false;
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returning mid-chapter: Hong Hong waits on the bead of the last level passed", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "0");
    const base = withPlayer("Lan");
    const done = { raw: 10, max: 10, errors: 0, hints: 0, completedAt: "2026-10-21T08:00:00Z" };
    const progress: Progress = {
      ...base,
      chapters: {
        ...base.chapters,
        "vuong-quoc-mau": { ...base.chapters["vuong-quoc-mau"], levels: { 1: done, 2: done } },
      },
    };

    await renderShell(<AdventureMap />, { progress });

    expect(await screen.findByText(/Xin chào Lan!/)).toBeInTheDocument();
    const hongHong = screen.getByTestId("hong-hong-guide");
    // Waypoint 2 = chapter 1, level 2 bead
    expect(hongHong).toHaveAttribute("data-pos", "2");
    expect(hongHong.closest("[data-reveal]")).toHaveAttribute("data-reveal", "idle");
    // Resting on a bead: the "Vào chơi" callout would sit under Hồng Hồng, so it is dropped
    expect(document.querySelector(".node .bubble")).toBeNull();
    expect(mockPlay).not.toHaveBeenCalledWith("success");
  });

  it("first visit (seen === null): no animation, sets seen = 0, Hong Hong stays at waypoint 0", async () => {
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBeNull();

    await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withPlayer("Bảo") },
    );

    // Welcome greeting
    expect(await screen.findByText(/Xin chào Bảo!/)).toBeInTheDocument();
    expect(document.querySelector(".node .bubble")).toHaveTextContent("Vào chơi");

    // Hong Hong is at resting waypoint 0
    const hongHong = screen.getByTestId("hong-hong-guide");
    expect(hongHong).toHaveAttribute("data-pos", "0");

    // Board is idle
    const board = hongHong.closest("[data-reveal]");
    expect(board).toHaveAttribute("data-reveal", "idle");

    // seen is saved as 0
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("0");

    // No success sound on first visit
    expect(mockPlay).not.toHaveBeenCalledWith("success");
  });

  it("unlock reveal (+1 milestone): hops through waypoints, plays success exactly ONCE under StrictMode, announces arrival in speech & live region", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "0");

    const view = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withChapter1Cleared(withPlayer("Lan")) },
    );

    // Switch to fake timers before animation timeline progresses
    vi.useFakeTimers();

    // Flush progress provider mount
    await act(async () => {
      await Promise.resolve();
    });

    const hongHong = screen.getByTestId("hong-hong-guide");

    // Advance through the hop timeline
    act(() => {
      vi.advanceTimersByTime(2500);
    });

    // Hong Hong reached waypoint 4 (Chapter 2)
    expect(hongHong).toHaveAttribute("data-pos", "4");

    // Audio 'success' called exactly once despite StrictMode
    const successCalls = mockPlay.mock.calls.filter(([sfx]) => sfx === "success");
    expect(successCalls).toHaveLength(1);

    // Speech bubble appeared
    expect(
      screen.getByText("Đã mở khóa Pháo đài Miễn dịch!", { selector: ".say" }),
    ).toBeInTheDocument();

    // Live region updated
    const liveRegion = screen.getByTestId("map-live-region");
    expect(liveRegion).toHaveTextContent("Đã mở khóa Pháo đài Miễn dịch!");

    // seen saved as 1
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("1");

    view.unmount();
  });

  it("clicking a locked island plays error sound, shakes, displays locked speech, announces in live region, does not navigate", async () => {
    const { router } = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withPlayer("Minh") },
    );

    // Chapter 2 is locked
    const ch2Btn = await screen.findByRole("button", { name: /^Chương 2:/ });
    expect(ch2Btn).toHaveAttribute("aria-disabled", "true");

    fireEvent.click(ch2Btn);

    // Plays error sound
    expect(mockPlay).toHaveBeenCalledWith("error");

    // Speech bubble appears
    expect(
      screen.getByText("Mình phải qua Vương quốc Máu trước đã!", { selector: ".say" }),
    ).toBeInTheDocument();

    // Live region announces
    const liveRegion = screen.getByTestId("map-live-region");
    expect(liveRegion).toHaveTextContent("Mình phải qua Vương quốc Máu trước đã!");

    // Router did not navigate
    expect(router.push).not.toHaveBeenCalled();
  });

  it("touch on unlocked island opens bottom sheet first; second tap or clicking action navigates", async () => {
    const { router } = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withPlayer("Hà") },
    );

    const ch1Btn = await screen.findByRole("button", { name: /^Chương 1:/ });

    // 1st touch
    fireEvent.pointerDown(ch1Btn, { pointerType: "touch" });
    fireEvent.click(ch1Btn);

    // Bottom sheet is opened, router hasn't pushed yet
    const sheetActionBtn = screen.getByRole("button", { name: "Vào chương" });
    expect(sheetActionBtn).toBeInTheDocument();
    expect(router.push).not.toHaveBeenCalled();

    // Clicking action button in bottom sheet navigates
    fireEvent.click(sheetActionBtn);
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau");
  });

  it("mouse click on unlocked island navigates directly without opening bottom sheet", async () => {
    const { router } = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withPlayer("Hà") },
    );

    const ch1Btn = await screen.findByRole("button", { name: /^Chương 1:/ });

    // Mouse pointerDown + click
    fireEvent.pointerDown(ch1Btn, { pointerType: "mouse" });
    fireEvent.click(ch1Btn);

    // Directly pushes to route
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau");
    expect(screen.queryByRole("button", { name: "Vào chương" })).not.toBeInTheDocument();
  });

  it("clicking a passed level bead replays that level; a locked bead only nudges", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "0");
    const base = withPlayer("Lan");
    const done = { raw: 10, max: 15, errors: 0, hints: 0, completedAt: "2026-10-21T08:00:00Z" };
    const progress: Progress = {
      ...base,
      chapters: {
        ...base.chapters,
        "vuong-quoc-mau": {
          ...base.chapters["vuong-quoc-mau"],
          videoWatchedAt: "2026-10-21T07:00:00Z",
          levels: { 1: done },
        },
      },
    };
    const { router } = await renderShell(<AdventureMap />, { progress });

    const list = await screen.findByRole("list", { name: "Nhiệm vụ trên đường đi" });
    expect(list.querySelectorAll("button.bead")).toHaveLength(11);

    fireEvent.click(screen.getByRole("button", { name: /nhiệm vụ 1: .*Đã qua, 10\/40 điểm/ }));
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/nhiem-vu-1");

    fireEvent.click(screen.getByRole("button", { name: /nhiệm vụ 2: .*Sẵn sàng/ }));
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/nhiem-vu-2");

    router.push.mockClear();
    const locked = screen.getByRole("button", { name: /Vương quốc Máu, nhiệm vụ 3:/ });
    expect(locked).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(locked);
    expect(router.push).not.toHaveBeenCalled();
    expect(mockPlay).toHaveBeenCalledWith("error");
    expect(screen.getByTestId("map-live-region")).toHaveTextContent("Qua nhiệm vụ 2 trước nhé!");
  });

  it("clicking during reveal animation fast-forwards immediately to destination", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "0");

    const view = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withChapter1Cleared(withPlayer("Lan")) },
    );

    vi.useFakeTimers();

    await act(async () => {
      await Promise.resolve();
    });

    const hongHong = screen.getByTestId("hong-hong-guide");
    const board = hongHong.closest("[data-reveal]");

    // Fast-forward by clicking any node button while animation is running
    const ch1Btn = screen.getByRole("button", { name: /^Chương 1:/ });
    fireEvent.pointerDown(ch1Btn, { pointerType: "mouse" });
    fireEvent.click(ch1Btn);

    // Animation fast-forwarded: running ends and pos snaps to target waypoint 4
    expect(hongHong).toHaveAttribute("data-pos", "4");
    expect(board).toHaveAttribute("data-reveal", "idle");

    view.unmount();
  });

  it("prefers-reduced-motion: snaps directly to destination without hopping, announces in live region, persists seen", async () => {
    mockPrefersReducedMotion = true;
    localStorage.setItem(MAP_SEEN_KEY, "0");

    await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withChapter1Cleared(withPlayer("Lan")) },
    );

    const hongHong = await screen.findByTestId("hong-hong-guide");

    // Immediately at destination waypoint 4
    expect(hongHong).toHaveAttribute("data-pos", "4");

    // Board stays idle
    const board = hongHong.closest("[data-reveal]");
    expect(board).toHaveAttribute("data-reveal", "idle");

    // Live region announces
    await waitFor(() => {
      const liveRegion = screen.getByTestId("map-live-region");
      expect(liveRegion).toHaveTextContent("Đã mở khóa Pháo đài Miễn dịch!");
    });

    // seen is persisted
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("1");
  });

  it("milestone 4 -> 5: returns animate=false, keeps Hong Hong at treasure, stays idle, persists seen=5", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "4");
    const m5Progress: Progress = {
      ...withAllCleared(withPlayer("Lan")),
      gateSolvedAt: "2026-10-20T08:00:00.000Z",
      certificateIssuedAt: "2026-10-20T08:00:00.000Z",
    };

    await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: m5Progress },
    );

    const hongHong = await screen.findByTestId("hong-hong-guide");
    expect(hongHong).toHaveAttribute("data-pos", "17");

    const board = hongHong.closest("[data-reveal]");
    expect(board).toHaveAttribute("data-reveal", "idle");

    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("5");
    expect(mockPlay).not.toHaveBeenCalledWith("success");
  });

  it("milestone 3 -> 5 (chest opened before seeing the map): hops from the gate to the treasure and announces it", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "3");
    const m5Progress: Progress = {
      ...withAllCleared(withPlayer("Lan")),
      gateSolvedAt: "2026-10-20T08:00:00.000Z",
      certificateIssuedAt: "2026-10-20T08:00:00.000Z",
    };

    const view = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: m5Progress },
    );

    vi.useFakeTimers();

    await act(async () => {
      await Promise.resolve();
    });

    const hongHong = screen.getByTestId("hong-hong-guide");
    const board = hongHong.closest("[data-reveal]");
    expect(board).toHaveAttribute("data-reveal", "running");
    // The chest stays locked until Hồng Hồng arrives
    const treasure = () => document.querySelector('[data-node-id="treasure"]');
    expect(treasure()).toHaveAttribute("aria-disabled", "true");

    act(() => {
      vi.advanceTimersByTime(6500);
    });

    expect(hongHong).toHaveAttribute("data-pos", "17");
    expect(treasure()).toHaveAttribute("aria-disabled", "false");
    expect(board).toHaveAttribute("data-reveal", "idle");
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("5");
    expect(screen.getByTestId("map-live-region")).toHaveTextContent("Kho báu đã mở!");

    view.unmount();
  });

  it("seen > now (reset or switched player): snaps directly to current milestone without animating, persists new seen", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "3");

    await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withChapter1Cleared(withPlayer("Bình")) },
    );

    const hongHong = await screen.findByTestId("hong-hong-guide");
    expect(hongHong).toHaveAttribute("data-pos", "4");

    const board = hongHong.closest("[data-reveal]");
    expect(board).toHaveAttribute("data-reveal", "idle");

    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("1");
    expect(mockPlay).not.toHaveBeenCalledWith("success");
  });

  it("multi-hop reveal (0 -> 3): hops across milestones to gate waypoint 14 and announces gate unlock", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "0");

    const view = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withAllCleared(withPlayer("Kha")) },
    );

    vi.useFakeTimers();

    await act(async () => {
      await Promise.resolve();
    });

    const hongHong = screen.getByTestId("hong-hong-guide");
    const board = hongHong.closest("[data-reveal]");
    expect(board).toHaveAttribute("data-reveal", "running");

    act(() => {
      vi.advanceTimersByTime(6500);
    });

    expect(hongHong).toHaveAttribute("data-pos", "14");
    expect(board).toHaveAttribute("data-reveal", "idle");
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("3");

    const liveRegion = screen.getByTestId("map-live-region");
    expect(liveRegion).toHaveTextContent("Đủ ba bảo vật rồi! Vào Cửa ải cuối thôi!");

    view.unmount();
  });

  it("hidden tab: does not animate or save seen while hidden; starts animation when tab becomes visible", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "0");

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "hidden",
    });

    const view = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withChapter1Cleared(withPlayer("Mai")) },
    );

    vi.useFakeTimers();

    await act(async () => {
      await Promise.resolve();
    });

    const hongHong = screen.getByTestId("hong-hong-guide");
    const board = hongHong.closest("[data-reveal]");

    expect(board).toHaveAttribute("data-reveal", "idle");
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("0");

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "visible",
    });

    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(board).toHaveAttribute("data-reveal", "running");

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(hongHong).toHaveAttribute("data-pos", "4");
    expect(board).toHaveAttribute("data-reveal", "idle");
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("1");

    view.unmount();
  });

  it("progress updated via StorageEvent when seen was null: animates to new milestone", async () => {
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBeNull();

    const { repo } = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withPlayer("Nam") },
    );

    const hongHong = await screen.findByTestId("hong-hong-guide");
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("0");
    expect(hongHong).toHaveAttribute("data-pos", "0");

    vi.useFakeTimers();

    const updatedProgress = withChapter1Cleared(withPlayer("Nam"));
    await repo.save(updatedProgress);

    await act(async () => {
      window.dispatchEvent(new StorageEvent("storage", { key: "heart_quest_progress" }));
      await Promise.resolve();
    });

    const board = hongHong.closest("[data-reveal]");
    expect(board).toHaveAttribute("data-reveal", "running");

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(hongHong).toHaveAttribute("data-pos", "4");
    expect(board).toHaveAttribute("data-reveal", "idle");
    expect(localStorage.getItem(MAP_SEEN_KEY)).toBe("1");
  });

  it("slow repo load: renders nothing while loading, then mounts correctly once ready", async () => {
    let resolveLoad: (p: Progress | null) => void;
    const slowRepo = {
      persistent: true,
      load: () =>
        new Promise<Progress | null>((resolve) => {
          resolveLoad = resolve;
        }),
      save: vi.fn().mockResolvedValue(undefined),
      reset: vi.fn().mockResolvedValue(undefined),
    };

    renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { repo: slowRepo },
    );

    expect(screen.queryByTestId("hong-hong-guide")).not.toBeInTheDocument();

    await act(async () => {
      resolveLoad!(withPlayer("Tuấn"));
    });

    expect(await screen.findByTestId("hong-hong-guide")).toBeInTheDocument();
  });

  it("unmount during animation clears all timers without errors or trailing sound", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "0");

    const view = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withChapter1Cleared(withPlayer("Vy")) },
    );

    vi.useFakeTimers();

    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    mockPlay.mockClear();

    view.unmount();

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(mockPlay).not.toHaveBeenCalled();
  });

  it("clicking the same locked node twice re-announces to live region both times", async () => {
    await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withPlayer("Trang") },
    );

    const ch2Btn = await screen.findByRole("button", { name: /^Chương 2:/ });
    const liveRegion = screen.getByTestId("map-live-region");

    fireEvent.click(ch2Btn);
    expect(liveRegion).toHaveTextContent("Mình phải qua Vương quốc Máu trước đã!");
    const key1 = Number(liveRegion.getAttribute("data-key"));
    expect(key1).toBeGreaterThan(0);

    fireEvent.click(ch2Btn);
    expect(liveRegion).toHaveTextContent("Mình phải qua Vương quốc Máu trước đã!");
    const key2 = Number(liveRegion.getAttribute("data-key"));
    expect(key2).toBeGreaterThan(key1);
  });

  it("staged unlock: destination node and island fog stay locked until Hong Hong arrives", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "0");

    const view = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withChapter1Cleared(withPlayer("Đức")) },
    );

    vi.useFakeTimers();

    await act(async () => {
      await Promise.resolve();
    });

    const ch2Btn = screen.getByRole("button", { name: /^Chương 2:/ });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(ch2Btn).toHaveAttribute("aria-disabled", "true");

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(ch2Btn).not.toHaveAttribute("aria-disabled", "true");

    view.unmount();
  });

  it("milestone 3 static: fogT is cleared, treasure node remains locked", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "3");

    await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withAllCleared(withPlayer("Bình")) },
    );

    // Treasure node button remains locked
    const trBtn = await screen.findByRole("button", { name: /^Kho báu/ });
    expect(trBtn).toHaveAttribute("aria-disabled", "true");

    // Fog T is dissolved (opacity 0)
    const fogT = document.querySelector(".fogT") as SVGElement;
    expect(fogT).toBeInTheDocument();
    expect(fogT.style.opacity).toBe("0");
  });

  it("milestone 2 -> 3 animation: fogT remains locked before arrival, clears once Hong Hong reaches the gate", async () => {
    localStorage.setItem(MAP_SEEN_KEY, "2");

    const milestone3 = withAllCleared(withPlayer("Chi"));

    const view = await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: milestone3 },
    );

    vi.useFakeTimers();

    await act(async () => {
      await Promise.resolve();
    });

    const fogT = document.querySelector(".fogT") as HTMLElement;
    expect(fogT).toBeInTheDocument();

    // Advance slightly into the animation before Hong Hong arrives at Gate
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Before arrival at destination: fogT is still present (opacity 1)
    expect(fogT.style.opacity).toBe("1");

    // Advance through the entire timeline until Hong Hong arrives
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    // After arrival at destination: fogT clears (opacity 0)
    expect(fogT.style.opacity).toBe("0");

    view.unmount();
  });

  it("Hong Hong guide moves with transform instead of left/top", async () => {
    await renderShell(
      <StrictMode>
        <AdventureMap />
      </StrictMode>,
      { progress: withPlayer("Bảo") },
    );

    const hongHong = await screen.findByTestId("hong-hong-guide");
    expect(hongHong).toBeInTheDocument();

    // Style of the wrapper contains translate(
    expect(hongHong.style.transform).toMatch(/translate\(/);

    // No left or top set according to waypoint
    expect(hongHong.style.left).toBeFalsy();
    expect(hongHong.style.top).toBeFalsy();
  });
});
