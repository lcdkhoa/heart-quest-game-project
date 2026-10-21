import { fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { CHAPTERS } from "@/content/chapters";
import { act, renderWithProviders, screen, userEvent } from "../../../test/render";
import { FakePlayerAdapter } from "./FakePlayerAdapter";
import type { YTNamespace } from "./loadYouTubeApi";
import StoryVideo from "./StoryVideo";
import { createYouTubeAdapter } from "./YouTubeAdapter";

const chapter = CHAPTERS[0];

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
  it("first mode shows only the custom controls and no next button", () => {
    const { container } = setup("first");
    expect(screen.getByRole("button", { name: "Phát" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lùi 10 giây" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Xem lại từ đầu" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Bước vào nhiệm vụ/i })).toBeNull();
    expect(container.querySelector("video")).not.toHaveAttribute("controls");
    expect(screen.getByText("Nhấn ▶ để xem câu chuyện của Hồng Hồng.")).toBeInTheDocument();
  });

  it("toggles between Phát and Tạm dừng", async () => {
    const { fake } = setup("first");
    await userEvent.click(screen.getByRole("button", { name: "Phát" }));
    expect(fake.playing).toBe(true);
    await userEvent.click(await screen.findByRole("button", { name: "Tạm dừng" }));
    expect(fake.playing).toBe(false);
    expect(screen.getByRole("button", { name: "Phát" })).toBeInTheDocument();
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

  it("calls onEnded once and shows the end message", () => {
    const { fake, onEnded } = setup("first");
    act(() => fake.finish());
    act(() => fake.finish());
    expect(onEnded).toHaveBeenCalledTimes(1);
    expect(
      screen.getByText("Video đã kết thúc. Nhiệm vụ của Hồng Hồng đang chờ bạn!"),
    ).toBeInTheDocument();
  });

  it("review mode renders a native <video controls> and no custom controls", () => {
    const { container } = setup("review");
    expect(container.querySelector("video")).toHaveAttribute("controls");
    expect(screen.queryByRole("button", { name: "Phát" })).toBeNull();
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
    await userEvent.click(screen.getByRole("button", { name: "Phát" }));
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

  it("destroys an adapter that resolves after unmount", async () => {
    const fake = new FakePlayerAdapter();
    let resolve!: (a: FakePlayerAdapter) => void;
    const { unmount } = setupYt(() => new Promise((r) => (resolve = r)));
    unmount();
    resolve(fake);
    await vi.waitFor(() => expect(fake.destroyed).toBe(true));
  });
});
