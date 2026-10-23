import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, screen, userEvent } from "../../../test/render";
import { renderShell, withChapter1Cleared, withPlayer } from "../shell/shellTestUtils";
import ChapterVideo from "./ChapterVideo";
import { FakePlayerAdapter } from "./FakePlayerAdapter";

async function setup(progress = withPlayer()) {
  const fake = new FakePlayerAdapter();
  const view = await renderShell(
    <ChapterVideo slug="vuong-quoc-mau" adapterFactory={() => fake} />,
    { progress },
  );
  return { fake, ...view };
}

describe("ChapterVideo", () => {
  // Chapter 1 has a YouTube id; go offline so these tests take the mp4 path without touching the network.
  beforeEach(() => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("after the video ends marks it watched and shows the next button", async () => {
    const { fake, repo, router } = await setup();
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(/Vương quốc Máu/i);
    expect(screen.queryByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ })).toBeNull();
    await screen.findByRole("button", { name: "Phát video" });
    await act(async () => {
      fake.finish();
    });
    const next = await screen.findByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ });
    expect((await repo.load())?.chapters["vuong-quoc-mau"].videoWatchedAt).toBeTruthy();
    await userEvent.click(next);
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/nhiem-vu");
    // controls do not swap mid-page after the first watch
    expect(screen.getByRole("button", { name: "Phát video" })).toBeInTheDocument();
  });

  it("an already watched chapter is in review mode with the next button right away", async () => {
    const { container } = await setup(withChapter1Cleared(withPlayer()));
    expect(await screen.findByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ })).toBeInTheDocument();
    expect(container.querySelector("video")).toHaveAttribute("controls");
    expect(screen.queryByRole("button", { name: "Phát video" })).toBeNull();
  });

  it("a cleared chapter without videoWatchedAt still shows the next button immediately", async () => {
    const cleared = withChapter1Cleared(withPlayer());
    const ch = cleared.chapters["vuong-quoc-mau"];
    await setup({
      ...cleared,
      chapters: { ...cleared.chapters, "vuong-quoc-mau": { ...ch, videoWatchedAt: null } },
    });
    expect(await screen.findByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ })).toBeInTheDocument();
  });

  it("review mode does not re-mark the video watched when it ends again", async () => {
    const { fake, repo } = await setup(withChapter1Cleared(withPlayer()));
    await screen.findByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ });
    const before = (await repo.load())?.chapters["vuong-quoc-mau"].videoWatchedAt;
    await act(async () => {
      fake.finish();
    });
    expect((await repo.load())?.chapters["vuong-quoc-mau"].videoWatchedAt).toBe(before);
  });
});
