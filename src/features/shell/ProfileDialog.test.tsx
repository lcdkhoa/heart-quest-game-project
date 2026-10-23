import { describe, expect, it, vi } from "vitest";
import { screen, userEvent, waitFor, within } from "../../../test/render";
import ProfileDialog from "./ProfileDialog";
import { renderShell, withChapter1Cleared, withPlayer } from "./shellTestUtils";

const seeded = () => withChapter1Cleared(withPlayer("Lan", "8A1"));

describe("ProfileDialog", () => {
  it("hosts the labelled sound switches (spec O20)", async () => {
    await renderShell(<ProfileDialog open onClose={vi.fn()} />, { progress: seeded() });
    const group = await screen.findByRole("group", { name: "Âm thanh" });
    const music = within(group).getByRole("button", { name: "Nhạc" });
    expect(music).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(music);
    expect(within(group).getByRole("button", { name: "Nhạc" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(group).getByRole("button", { name: "Hiệu ứng" })).toBeInTheDocument();
  });

  it("changing name asks confirmation before creating a new profile", async () => {
    const onClose = vi.fn();
    const { repo } = await renderShell(<ProfileDialog open onClose={onClose} />, {
      progress: seeded(),
    });
    const name = await screen.findByLabelText(/Tên nhà thám hiểm/);
    await userEvent.clear(name);
    await userEvent.type(name, "Minh");
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }));
    expect(screen.getByText(/Đổi tên sẽ tạo hồ sơ mới/)).toBeInTheDocument();
    expect((await repo.load())?.player?.name).toBe("Lan"); // nothing saved yet
    await userEvent.click(screen.getByRole("button", { name: /Đổi tên và tạo hồ sơ mới/ }));
    await waitFor(async () => {
      const saved = await repo.load();
      expect(saved?.player?.name).toBe("Minh");
      expect(saved?.chapters["vuong-quoc-mau"].clearedAt).toBeNull();
    });
    expect(onClose).toHaveBeenCalled();
  });

  it("cancelling the confirmation keeps the old profile", async () => {
    const { repo } = await renderShell(<ProfileDialog open onClose={vi.fn()} />, {
      progress: seeded(),
    });
    const name = await screen.findByLabelText(/Tên nhà thám hiểm/);
    await userEvent.clear(name);
    await userEvent.type(name, "Minh");
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await userEvent.click(screen.getByRole("button", { name: /Giữ tên cũ/ }));
    expect((await repo.load())?.player?.name).toBe("Lan");
  });

  it("changing only class keeps progress", async () => {
    const onClose = vi.fn();
    const { repo } = await renderShell(<ProfileDialog open onClose={onClose} />, {
      progress: seeded(),
    });
    const cls = await screen.findByLabelText(/Lớp/);
    await userEvent.clear(cls);
    await userEvent.type(cls, "8B2");
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(async () => {
      const saved = await repo.load();
      expect(saved?.player).toEqual({ name: "Lan", className: "8B2" });
      expect(saved?.chapters["vuong-quoc-mau"].clearedAt).not.toBeNull();
    });
    expect(screen.queryByText(/Đổi tên sẽ tạo hồ sơ mới/)).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalled();
  });

  it("new player asks to confirm, then resets and goes to welcome", async () => {
    const { repo, router } = await renderShell(<ProfileDialog open onClose={vi.fn()} />, {
      progress: seeded(),
    });
    await userEvent.click(await screen.findByRole("button", { name: /Người chơi mới/ }));
    expect(
      screen.getByText(
        "Bắt đầu cho người chơi mới? Tiến độ hiện tại trên thiết bị sẽ được xóa. Hãy tải giấy chứng nhận và kết quả trước khi tiếp tục.",
      ),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Bắt đầu lại/ }));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
    expect(await repo.load()).toBeNull();
  });
});
