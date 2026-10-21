import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor } from "../../../test/render";
import { MAP_SEEN_KEY } from "./mapSeen";
import AdventureMap from "./AdventureMap";
import { renderShell, withChapter1Cleared, withPlayer } from "../shell/shellTestUtils";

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
});
