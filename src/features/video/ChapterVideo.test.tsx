import { describe, expect, it } from "vitest";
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
  it("after the video ends marks it watched and shows the next button", async () => {
    const { fake, repo, router } = await setup();
    await screen.findByRole("heading", { level: 1, name: "Vương quốc Máu" }).catch(() => null);
    expect(screen.queryByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ })).toBeNull();
    await screen.findByRole("button", { name: "Phát" });
    await act(async () => fake.finish());
    const next = await screen.findByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ });
    expect((await repo.load())?.chapters["vuong-quoc-mau"].videoWatchedAt).toBeTruthy();
    await userEvent.click(next);
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/nhiem-vu");
    // controls do not swap mid-page after the first watch
    expect(screen.getByRole("button", { name: "Phát" })).toBeInTheDocument();
  });

  it("an already watched chapter is in review mode with the next button right away", async () => {
    const { container } = await setup(withChapter1Cleared(withPlayer()));
    expect(await screen.findByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ })).toBeInTheDocument();
    expect(container.querySelector("video")).toHaveAttribute("controls");
    expect(screen.queryByRole("button", { name: "Phát" })).toBeNull();
  });
});
