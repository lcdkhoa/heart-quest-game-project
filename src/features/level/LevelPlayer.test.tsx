import { describe, expect, it, vi } from "vitest";
import { renderShell, withPlayer } from "@/features/shell/shellTestUtils";
import StubLevel from "@/games/StubLevel";
import { screen, userEvent, waitFor } from "../../../test/render";
import LevelPlayer from "./LevelPlayer";

const resolve = () => StubLevel;

describe("LevelPlayer", () => {
  it("records once, then goes to the next level", async () => {
    const { router, repo } = await renderShell(
      <LevelPlayer slug="vuong-quoc-mau" level={1} resolveLevel={resolve} />,
      { progress: withPlayer() },
    );
    const btn = await screen.findByRole("button", { name: "Hoàn thành giả" });
    await userEvent.dblClick(btn);
    await waitFor(() => expect(router.push).toHaveBeenCalledTimes(1), { timeout: 2000 });
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/nhiem-vu-2");
    const saved = await repo.load();
    expect(saved?.chapters["vuong-quoc-mau"].levels[1]).toMatchObject({
      raw: 5,
      max: 10,
      errors: 1,
      hints: 0,
    });
  });

  it("goes to the reward page after the last level", async () => {
    const { router } = await renderShell(
      <LevelPlayer slug="vuong-quoc-mau" level={3} resolveLevel={resolve} />,
      { progress: withPlayer() },
    );
    await userEvent.click(await screen.findByRole("button", { name: "Hoàn thành giả" }));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/phan-thuong"), {
      timeout: 2000,
    });
  });

  it("shows a placeholder when the level is not built yet", async () => {
    await renderShell(<LevelPlayer slug="vuong-quoc-mau" level={1} resolveLevel={() => null} />, {
      progress: withPlayer(),
    });
    expect(await screen.findByText("Nhiệm vụ đang được xây dựng")).toBeInTheDocument();
  });

  it("back-to-map asks for confirmation while playing", async () => {
    const { router } = await renderShell(
      <LevelPlayer slug="vuong-quoc-mau" level={1} resolveLevel={resolve} />,
      { progress: withPlayer() },
    );
    await userEvent.click(await screen.findByRole("button", { name: /Trở về bản đồ/ }));
    expect(screen.getByText("Thoát nhiệm vụ?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Thoát" }));
    expect(router.push).toHaveBeenCalledWith("/ban-do");
  });

  it("replay remounts the level", async () => {
    const Counter = vi.fn(() => <p>mount</p>);
    await renderShell(
      <LevelPlayer slug="vuong-quoc-mau" level={1} resolveLevel={() => Counter} />,
      { progress: withPlayer() },
    );
    await screen.findByText("mount");
    const before = Counter.mock.calls.length;
    await userEvent.click(screen.getByRole("button", { name: "Chơi lại nhiệm vụ" }));
    expect(Counter.mock.calls.length).toBeGreaterThan(before);
  });
});
