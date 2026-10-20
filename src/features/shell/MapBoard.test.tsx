import { describe, expect, it } from "vitest";
import { screen, userEvent } from "../../../test/render";
import MapBoard from "./MapBoard";
import { renderShell, withAllCleared, withChapter1Cleared, withPlayer } from "./shellTestUtils";

describe("MapBoard", () => {
  it("shows chapter 2 locked until chapter 1 cleared", async () => {
    await renderShell(<MapBoard />, { progress: withPlayer() });
    const ch2 = await screen.findByRole("button", { name: /PHÁO ĐÀI MIỄN DỊCH/ });
    expect(ch2).toBeDisabled();
    expect(ch2).toHaveTextContent("🔒 Khóa");
    const ch1 = screen.getByRole("button", { name: /VƯƠNG QUỐC MÁU/ });
    expect(ch1).toBeEnabled();
    expect(ch1).toHaveTextContent("▶ Khám phá");
  });

  it("unlocks chapter 2 and marks chapter 1 rescued once cleared", async () => {
    const { router } = await renderShell(<MapBoard />, {
      progress: withChapter1Cleared(withPlayer()),
    });
    const ch2 = await screen.findByRole("button", { name: /PHÁO ĐÀI MIỄN DỊCH/ });
    expect(ch2).toBeEnabled();
    expect(screen.getByRole("button", { name: /VƯƠNG QUỐC MÁU/ })).toHaveTextContent(
      "✓ Đã giải cứu",
    );
    expect(screen.getByText("Đã giải cứu 1 / 3")).toBeInTheDocument();
    expect(screen.getByText("⭐ 89 / 300")).toBeInTheDocument();
    await userEvent.click(ch2);
    expect(router.push).toHaveBeenCalledWith("/phao-dai-mien-dich");
  });

  it("greets the player", async () => {
    await renderShell(<MapBoard />, { progress: withPlayer("Lan") });
    expect(await screen.findByText(/Xin chào Lan!/)).toBeInTheDocument();
  });

  it("gate button starts locked: '🔒 Chưa mở khóa'", async () => {
    await renderShell(<MapBoard />, { progress: withPlayer() });
    expect(await screen.findByRole("button", { name: "🔒 Chưa mở khóa" })).toBeDisabled();
  });

  it("gate button opens the gate once all chapters are cleared", async () => {
    const { router } = await renderShell(<MapBoard />, {
      progress: withAllCleared(withPlayer()),
    });
    const open = await screen.findByRole("button", { name: "🔑 MỞ CỔNG KHO BÁU" });
    expect(open).toBeEnabled();
    await userEvent.click(open);
    expect(router.push).toHaveBeenCalledWith("/cua-ai-cuoi");
  });

  it("gate button becomes '🏆 XEM GIẤY CHỨNG NHẬN' after the certificate is issued", async () => {
    const all = withAllCleared(withPlayer());
    const { router } = await renderShell(<MapBoard />, {
      progress: {
        ...all,
        gateSolvedAt: "2026-10-20T09:00:00.000Z",
        certificateIssuedAt: "2026-10-20T09:05:00.000Z",
      },
    });
    await userEvent.click(await screen.findByRole("button", { name: "🏆 XEM GIẤY CHỨNG NHẬN" }));
    expect(router.push).toHaveBeenCalledWith("/giay-chung-nhan");
  });
});
