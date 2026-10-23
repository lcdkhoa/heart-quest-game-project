import { beforeEach, describe, expect, it, vi } from "vitest";
import { CHAPTERS } from "@/content/chapters";
import { seeded, shuffle } from "@/games/engine/rng";
import { screen, userEvent, waitFor } from "../../../test/render";
import { renderShell, withAllCleared, withPlayer } from "../shell/shellTestUtils";
import GateBoard from "./GateBoard";

const cleared = () => withAllCleared(withPlayer());
const roleBtn = (i: number) =>
  screen.getByRole("button", { name: new RegExp(CHAPTERS[i].relicRole) });
const doorBtn = () => screen.queryByRole("button", { name: "Mở cánh cổng kho báu" });
const relicBtn = (i: number) =>
  screen.getByRole("button", { name: new RegExp(CHAPTERS[i].mapRelicName, "i") });

async function setup(rng?: () => number, progress = cleared()) {
  const r = await renderShell(<GateBoard rng={rng} />, { progress });
  await screen.findByRole("heading", { level: 1 });
  return r;
}

describe("GateBoard", () => {
  // jsdom has no canvas; the spark layer then stays idle.
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("tapping a lock before choosing a relic shows 'Hãy chọn bảo vật trước khi ghép!'", async () => {
    await setup();
    expect(screen.getByRole("status")).toHaveTextContent("Hãy chọn bảo vật đầu tiên!");
    await userEvent.click(roleBtn(0));
    expect(screen.getByRole("status")).toHaveTextContent("Hãy chọn bảo vật trước khi ghép!");
  });

  it("wrong match shows the retry hint and keeps the relic selectable", async () => {
    await setup();
    await userEvent.click(relicBtn(0));
    expect(screen.getByRole("status")).toHaveTextContent(
      `Đã chọn ${CHAPTERS[0].relicName}. Hãy chọn đúng vai trò!`,
    );
    await userEvent.click(roleBtn(1));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Chưa đúng! Hãy suy nghĩ về vai trò của bảo vật và thử lại.",
    );
    expect(relicBtn(0)).toBeEnabled();
    expect(relicBtn(0)).toHaveAttribute("aria-pressed", "false");
    expect(roleBtn(1)).toHaveAttribute("data-state", "locked");
    expect(doorBtn()).toBeNull();
  });

  it("tapping the selected relic again puts it back", async () => {
    await setup();
    await userEvent.click(relicBtn(2));
    expect(relicBtn(2)).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(relicBtn(2));
    expect(relicBtn(2)).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toHaveTextContent("Hãy chọn bảo vật đầu tiên!");
  });

  it("keyboard: Enter on a relic then Enter on its lock matches it", async () => {
    await setup();
    relicBtn(1).focus();
    await userEvent.keyboard("{Enter}");
    roleBtn(1).focus();
    await userEvent.keyboard("{Enter}");
    expect(roleBtn(1)).toHaveAttribute("data-state", "open");
  });

  it("correct matches lock pairs; after 3 the door opens on click, issues the certificate and goes to it", async () => {
    const { repo, router } = await setup();
    await userEvent.click(relicBtn(0));
    await userEvent.click(roleBtn(0));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Chính xác! Tiếp tục ghép bảo vật còn lại.",
    );
    expect(relicBtn(0)).toBeDisabled();
    expect(roleBtn(0)).toHaveAttribute("data-state", "open");
    expect(screen.getAllByTestId("gate-slot")[0]).toHaveAttribute("data-lit", "true");
    for (const i of [1, 2]) {
      await userEvent.click(relicBtn(i));
      await userEvent.click(roleBtn(i));
    }
    expect(screen.getByRole("status")).toHaveTextContent(
      "Xuất sắc! Tất cả ổ khóa đã được giải mã.",
    );
    expect(screen.getByRole("status")).toHaveTextContent("Chạm vào cánh cổng để mở!");
    await waitFor(async () => expect((await repo.load())?.gateSolvedAt).toBeTruthy());
    // The gate waits for the player; the relic tray is still there.
    expect(screen.getByTestId("gate-scene")).toHaveAttribute("data-open", "false");
    expect(screen.getByRole("group", { name: "Túi bảo vật" })).toBeInTheDocument();

    await userEvent.click(doorBtn()!);
    expect(screen.getByTestId("gate-scene")).toHaveAttribute("data-open", "true");
    expect(screen.getByTestId("certificate-reveal")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Túi bảo vật" })).toBeNull();
    expect(doorBtn()).toBeNull();
    await waitFor(async () => expect((await repo.load())?.certificateIssuedAt).toBeTruthy());
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/giay-chung-nhan"), {
      timeout: 6000,
    });
  }, 15000);

  it("lock order is shuffled by rng (not index-aligned for the seeded rng)", async () => {
    let seed = 1;
    while (shuffle([0, 1, 2], seeded(seed)).join() === "0,1,2") seed++;
    const order = shuffle([0, 1, 2], seeded(seed));
    await setup(seeded(seed));
    const locks = screen.getAllByTestId("lock").map((el) => el.textContent ?? "");
    order.forEach((idx, pos) => expect(locks[pos]).toContain(CHAPTERS[idx].relicRole));
  });

  it("already solved gate renders shut with every lock open and the door ready", async () => {
    const { router } = await setup(undefined, {
      ...cleared(),
      gateSolvedAt: "2026-10-20T08:00:00.000Z",
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Xuất sắc! Tất cả ổ khóa đã được giải mã.",
    );
    expect(screen.getByTestId("gate-scene")).toHaveAttribute("data-open", "false");
    await userEvent.click(doorBtn()!);
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/giay-chung-nhan"), {
      timeout: 6000,
    });
  }, 15000);
});
