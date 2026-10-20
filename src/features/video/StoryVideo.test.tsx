import { fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { CHAPTERS } from "@/content/chapters";
import { act, renderWithProviders, screen, userEvent } from "../../../test/render";
import { FakePlayerAdapter } from "./FakePlayerAdapter";
import StoryVideo from "./StoryVideo";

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
