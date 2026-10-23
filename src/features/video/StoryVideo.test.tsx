import { fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { CHAPTERS } from "@/content/chapters";
import { act, renderWithProviders, screen, userEvent, within } from "../../../test/render";
import { FakePlayerAdapter } from "./FakePlayerAdapter";
import type { YTNamespace } from "./loadYouTubeApi";
import StoryVideo from "./StoryVideo";
import { createYouTubeAdapter } from "./YouTubeAdapter";

// Pin the mp4 path: these tests drive the <video> element, not the YouTube player.
const chapter = { ...CHAPTERS[0], youtubeId: null };

function setup(mode: "first" | "review", onEnded = vi.fn()) {
  const fake = new FakePlayerAdapter();
  const view = renderWithProviders(
    <AudioProvider>
      <StoryVideo chapter={chapter} mode={mode} onEnded={onEnded} adapterFactory={() => fake} />
    </AudioProvider>,
  );
  return { fake, onEnded, ...view };
}

describe("StoryVideo", () => {
  it("first mode shows only the custom controls, big play button, lock hint and no next button", () => {
    const { container } = setup("first");
    expect(screen.getByRole("button", { name: "Phát video" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lùi 10 giây" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Xem lại từ đầu" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Phát video câu chuyện của Hồng Hồng" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Bước vào nhiệm vụ/i })).toBeNull();
    expect(container.querySelector("video")).not.toHaveAttribute("controls");
    expect(screen.getByText("Xem hết video để mở khóa nhiệm vụ của chương.")).toBeInTheDocument();
  });

  it("toggles between Phát and Tạm dừng and hides big play on first play", async () => {
    const { fake } = setup("first");
    const playBtn = screen.getByRole("button", { name: "Phát video" });
    await userEvent.click(playBtn);
    expect(fake.playing).toBe(true);
    expect(
      screen.queryByRole("button", { name: "Phát video câu chuyện của Hồng Hồng" }),
    ).toBeNull();

    await userEvent.click(await screen.findByRole("button", { name: "Tạm dừng video" }));
    expect(fake.playing).toBe(false);
    expect(screen.getByRole("button", { name: "Phát video" })).toBeInTheDocument();
  });

  it("big play button triggers play and disappears", async () => {
    const { fake } = setup("first");
    const bigPlay = screen.getByRole("button", { name: "Phát video câu chuyện của Hồng Hồng" });
    await userEvent.click(bigPlay);
    expect(fake.playing).toBe(true);
    expect(
      screen.queryByRole("button", { name: "Phát video câu chuyện của Hồng Hồng" }),
    ).toBeNull();
  });

  it("Lùi 10 giây at 6s seeks to 0 and at 25s seeks to 15", async () => {
    const { fake } = setup("first");
    fake.time = 6;
    await userEvent.click(screen.getByRole("button", { name: "Lùi 10 giây" }));
    expect(fake.seeks).toEqual([0]);
    fake.time = 25;
    await userEvent.click(screen.getByRole("button", { name: "Lùi 10 giây" }));
    expect(fake.seeks).toEqual([0, 15]);
  });

  it("Xem lại từ đầu seeks to 0 and plays", async () => {
    const { fake } = setup("first");
    fake.time = 30;
    await userEvent.click(screen.getByRole("button", { name: "Xem lại từ đầu" }));
    expect(fake.seeks).toEqual([0]);
    expect(fake.playing).toBe(true);
  });

  it("calls onEnded once, shows end-card with single CTA, and status announced", () => {
    const { fake, onEnded } = setup("first");
    act(() => fake.finish());
    act(() => fake.finish());
    expect(onEnded).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("Đã mở khóa nhiệm vụ!");
    expect(screen.getByTestId("video-endcard")).toBeInTheDocument();
    // AC-B5: Exactly one CTA in DOM
    const ctas = screen.getAllByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ });
    expect(ctas).toHaveLength(1);
    // F3: Big play button must NOT be present under end-card
    expect(
      screen.queryByRole("button", { name: "Phát video câu chuyện của Hồng Hồng" }),
    ).toBeNull();
  });

  it("F3: big play button is not present when video ends directly before start", () => {
    const { fake } = setup("first");
    act(() => fake.finish());
    expect(screen.getByTestId("video-endcard")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Phát video câu chuyện của Hồng Hồng" }),
    ).toBeNull();
  });

  it("clicking Xem lại video hides end-card, replays from 0, and CTA moves to bottom slot", async () => {
    const { fake } = setup("first");
    act(() => fake.finish());

    expect(screen.getByTestId("video-endcard")).toBeInTheDocument();
    const replayBtn = screen.getByRole("button", { name: "Xem lại video" });
    await userEvent.click(replayBtn);

    expect(fake.seeks).toContain(0);
    expect(fake.playing).toBe(true);
    expect(screen.queryByTestId("video-endcard")).toBeNull();

    // CTA button is now in the bottom slot, and still strictly ONE in DOM
    const ctas = screen.getAllByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ });
    expect(ctas).toHaveLength(1);
    expect(screen.getByText("Bạn đã xem xong câu chuyện.")).toBeInTheDocument();
  });

  it("review mode renders a native <video controls> and no custom controls", () => {
    const { container } = setup("review");
    expect(container.querySelector("video")).toHaveAttribute("controls");
    expect(screen.queryByRole("button", { name: "Phát video" })).toBeNull();
  });

  it("uses the chapter poster, mp4 and no autoplay", () => {
    const { container } = setup("first");
    const video = container.querySelector("video")!;
    expect(video).toHaveAttribute("src", chapter.mp4);
    expect(video).toHaveAttribute("poster", chapter.image);
    expect(video).not.toHaveAttribute("autoplay");
  });

  it("mp4 first mode snaps seeking beyond the furthest watched point back", () => {
    const { container } = setup("first");
    const video = container.querySelector("video")!;
    let time = 0;
    Object.defineProperty(video, "currentTime", {
      configurable: true,
      get: () => time,
      set: (v: number) => {
        time = v;
      },
    });
    time = 12;
    fireEvent(video, new Event("timeupdate"));
    time = 80;
    fireEvent(video, new Event("seeking"));
    expect(time).toBe(12);
    time = 5;
    fireEvent(video, new Event("seeking"));
    expect(time).toBe(5);
  });

  it("review mode does not snap seeking", () => {
    const { container } = setup("review");
    const video = container.querySelector("video")!;
    let time = 80;
    Object.defineProperty(video, "currentTime", {
      configurable: true,
      get: () => time,
      set: (v: number) => {
        time = v;
      },
    });
    fireEvent(video, new Event("seeking"));
    expect(time).toBe(80);
  });
});

describe("StoryVideo with a YouTube source", () => {
  const ytChapter = { ...CHAPTERS[0], youtubeId: "abc123" };

  function setupYt(
    factory: (...a: never[]) => Promise<FakePlayerAdapter>,
    mode: "first" | "review" = "first",
    onEnded = vi.fn(),
  ) {
    const mp4 = vi.fn(() => new FakePlayerAdapter());
    const view = renderWithProviders(
      <AudioProvider>
        <StoryVideo
          chapter={ytChapter}
          mode={mode}
          onEnded={onEnded}
          adapterFactory={mp4}
          youtubeAdapterFactory={factory as never}
        />
      </AudioProvider>,
    );
    return { mp4, onEnded, ...view };
  }

  it("uses the YouTube host with a click-blocking overlay in first mode and the shared controls", async () => {
    const fake = new FakePlayerAdapter();
    const factory = vi.fn(async () => fake);
    const { container, onEnded } = setupYt(factory);
    expect(container.querySelector("video")).toBeNull();
    expect(screen.getByTestId("youtube-overlay")).toBeInTheDocument();
    await vi.waitFor(() => expect(factory).toHaveBeenCalledTimes(1));
    expect(factory.mock.calls[0] as unknown[]).toEqual([
      screen.getByTestId("youtube-host"),
      "abc123",
      "first",
    ]);
    await act(async () => {});
    await userEvent.click(screen.getByRole("button", { name: "Phát video" }));
    expect(fake.playing).toBe(true);
    fake.time = 30;
    await userEvent.click(screen.getByRole("button", { name: "Lùi 10 giây" }));
    expect(fake.seeks).toEqual([20]);
    await userEvent.click(screen.getByRole("button", { name: "Xem lại từ đầu" }));
    expect(fake.seeks).toEqual([20, 0]);
    act(() => fake.finish());
    expect(onEnded).toHaveBeenCalledTimes(1);
  });

  it("review mode has no overlay", async () => {
    const factory = vi.fn(async () => new FakePlayerAdapter());
    setupYt(factory, "review");
    await vi.waitFor(() => expect(factory).toHaveBeenCalled());
    expect(screen.queryByTestId("youtube-overlay")).toBeNull();
  });

  it("falls back to mp4 when the YouTube player cannot start", async () => {
    const { container, mp4 } = setupYt(() => Promise.reject(new Error("blocked")));
    await vi.waitFor(() => expect(container.querySelector("video")).not.toBeNull());
    expect(mp4).toHaveBeenCalledTimes(1);
  });

  it("falls back to mp4 on a later player error", async () => {
    const fake = new FakePlayerAdapter();
    const { container, mp4 } = setupYt(async () => fake);
    await act(async () => {});
    act(() => fake.fail());
    await vi.waitFor(() => expect(container.querySelector("video")).not.toBeNull());
    expect(fake.destroyed).toBe(true);
    expect(mp4).toHaveBeenCalledTimes(1);
  });

  it("stays on mp4 when the chapter has no youtubeId", () => {
    const { container } = setup("first");
    expect(container.querySelector("video")).not.toBeNull();
  });

  it("falls back to mp4 when the real adapter never becomes ready", async () => {
    vi.useFakeTimers();
    try {
      const player = { destroy: vi.fn() };
      const yt = {
        Player: vi.fn(function () {
          return player;
        }),
      } as unknown as YTNamespace;
      const { container } = setupYt(((h: HTMLElement, id: string, m: "first" | "review") =>
        createYouTubeAdapter(h, id, m, async () => yt, 500)) as never);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(500);
      });
      expect(container.querySelector("video")).not.toBeNull();
      expect(player.destroy).toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  describe("loading state", () => {
    function deferred() {
      const fake = new FakePlayerAdapter();
      let ready!: () => void;
      const factory = vi.fn(
        () =>
          new Promise<FakePlayerAdapter>((r) => {
            ready = () => r(fake);
          }),
      );
      return { fake, factory, ready: () => ready() };
    }
    const bigPlayName = "Phát video câu chuyện của Hồng Hồng";

    it("first mode: poster, status and busy container show and controls are disabled until ready", async () => {
      const { fake, factory, ready } = deferred();
      setupYt(factory);
      const poster = screen.getByTestId("youtube-poster");
      expect(poster).toHaveAttribute("src", ytChapter.image);
      expect(poster).toHaveStyle({ opacity: "1" });
      expect(screen.getByTestId("youtube-loading")).toHaveAttribute("role", "status");
      expect(screen.getByTestId("youtube-loading")).toHaveTextContent("Đang tải video…");
      expect(screen.getByTestId("youtube-host").parentElement).toHaveAttribute("aria-busy", "true");
      expect(screen.getByRole("button", { name: bigPlayName })).toBeDisabled();
      for (const name of ["Phát video", "Lùi 10 giây", "Xem lại từ đầu"]) {
        expect(screen.getByRole("button", { name })).toBeDisabled();
      }

      await act(async () => ready());
      expect(screen.queryByText("Đang tải video…")).toBeNull();
      expect(screen.getByTestId("youtube-poster")).toHaveStyle({ opacity: "0" });
      expect(screen.getByTestId("youtube-host").parentElement).toHaveAttribute(
        "aria-busy",
        "false",
      );
      expect(screen.getByRole("button", { name: bigPlayName })).toBeEnabled();
      await userEvent.click(screen.getByRole("button", { name: bigPlayName }));
      expect(fake.playing).toBe(true);
    });

    it("review mode shows poster and status while loading and hides them when ready", async () => {
      const { factory, ready } = deferred();
      setupYt(factory, "review");
      expect(screen.getByTestId("youtube-poster")).toHaveStyle({ opacity: "1" });
      expect(screen.getByText("Đang tải video…")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: bigPlayName })).toBeNull();
      await act(async () => ready());
      expect(screen.queryByText("Đang tải video…")).toBeNull();
      expect(screen.getByTestId("youtube-poster")).toHaveStyle({ opacity: "0" });
    });

    it("drops the loading state when falling back to mp4, which keeps its poster", async () => {
      const { container } = setupYt(() => Promise.reject(new Error("blocked")));
      await vi.waitFor(() => expect(container.querySelector("video")).not.toBeNull());
      expect(screen.queryByText("Đang tải video…")).toBeNull();
      expect(container.querySelector("video")).toHaveAttribute("poster", ytChapter.image);
      expect(screen.getByRole("button", { name: "Phát video" })).toBeEnabled();
    });

    it("mp4 source never shows the loading state", () => {
      const { container } = setup("first");
      expect(screen.queryByText("Đang tải video…")).toBeNull();
      expect(container.querySelector("[aria-busy]")).toBeNull();
    });

    describe("reduced motion", () => {
      const original = window.matchMedia;
      afterEach(() => {
        window.matchMedia = original;
      });
      function mockMatchMedia(reduce: boolean) {
        window.matchMedia = ((q: string) => ({
          matches: reduce && q.includes("prefers-reduced-motion"),
          media: q,
          addEventListener: () => {},
          removeEventListener: () => {},
        })) as never;
      }

      it("stops the spinner and the poster fade, keeping the text", () => {
        mockMatchMedia(true);
        setupYt(deferred().factory);
        expect(screen.getByText("Đang tải video…")).toBeInTheDocument();
        const spinner = within(screen.getByTestId("youtube-loading")).getByRole("progressbar", {
          hidden: true,
        });
        expect(spinner).toHaveStyle({ animation: "none" });
        expect(screen.getByTestId("youtube-poster")).toHaveStyle({ transition: "none" });
      });

      it("animates the spinner and fades the poster otherwise", () => {
        mockMatchMedia(false);
        setupYt(deferred().factory);
        expect(
          within(screen.getByTestId("youtube-loading")).getByRole("progressbar", { hidden: true }),
        ).not.toHaveStyle({
          animation: "none",
        });
        expect(screen.getByTestId("youtube-poster")).toHaveStyle({
          transition: "opacity 0.2s ease",
        });
      });
    });
  });

  it("destroys an adapter that resolves after unmount", async () => {
    const fake = new FakePlayerAdapter();
    let resolve!: (a: FakePlayerAdapter) => void;
    const { unmount } = setupYt(() => new Promise((r) => (resolve = r)));
    unmount();
    resolve(fake);
    await vi.waitFor(() => expect(fake.destroyed).toBe(true));
  });
});
