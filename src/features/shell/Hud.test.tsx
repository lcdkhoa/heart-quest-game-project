import { usePathname } from "next/navigation";
import { describe, expect, it, vi } from "vitest";
import { screen, userEvent } from "../../../test/render";
import Hud, { AppFooter } from "./Hud";
import { renderShell, withChapter1Cleared, withPlayer } from "./shellTestUtils";

describe("Hud", () => {
  it("shows '0 / 300' and the player's name", async () => {
    vi.mocked(usePathname).mockReturnValue("/ban-do");
    await renderShell(<Hud />, { progress: withPlayer("Lan") });
    expect(await screen.findByText("Lan")).toBeInTheDocument();
    expect(screen.getByText("0 / 300")).toBeInTheDocument();
  });

  it("adds up cleared chapters", async () => {
    vi.mocked(usePathname).mockReturnValue("/ban-do");
    await renderShell(<Hud />, { progress: withChapter1Cleared(withPlayer()) });
    expect(await screen.findByText("89 / 300")).toBeInTheDocument();
  });

  it("hides the map button on /ban-do, shows it elsewhere", async () => {
    vi.mocked(usePathname).mockReturnValue("/ban-do");
    const a = await renderShell(<Hud />, { progress: withPlayer() });
    await screen.findByText("0 / 300");
    expect(screen.queryByRole("button", { name: /Bản đồ/ })).not.toBeInTheDocument();
    a.unmount();

    vi.mocked(usePathname).mockReturnValue("/vuong-quoc-mau/nhiem-vu");
    const b = await renderShell(<Hud />, { progress: withPlayer() });
    await userEvent.click(await screen.findByRole("button", { name: /Bản đồ/ }));
    expect(b.router.push).toHaveBeenCalledWith("/ban-do");
  });

  it("hides the map button on level routes (the level's own guarded exit is used)", async () => {
    vi.mocked(usePathname).mockReturnValue("/vuong-quoc-mau/nhiem-vu-2");
    await renderShell(<Hud />, { progress: withPlayer() });
    await screen.findByText("0 / 300");
    expect(screen.queryByRole("button", { name: /Bản đồ/ })).not.toBeInTheDocument();
  });

  it("offers audio toggles and opens the profile dialog", async () => {
    vi.mocked(usePathname).mockReturnValue("/ban-do");
    await renderShell(<Hud />, { progress: withPlayer() });
    expect(await screen.findByRole("button", { name: "Nhạc" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: "Hiệu ứng" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(screen.getByRole("button", { name: /Hồ sơ/ }));
    expect(await screen.findByLabelText(/Tên nhà thám hiểm/)).toHaveValue("Lan");
  });

  it("gives the Hồ sơ and Bản đồ buttons exact accessible names (icon-only below md, O20)", async () => {
    vi.mocked(usePathname).mockReturnValue("/vuong-quoc-mau/nhiem-vu");
    await renderShell(<Hud />, { progress: withPlayer() });
    const map = await screen.findByRole("button", { name: "Bản đồ" });
    const profile = screen.getByRole("button", { name: "Hồ sơ" });
    expect(map).toHaveAttribute("aria-label", "Bản đồ");
    expect(profile).toHaveAttribute("aria-label", "Hồ sơ");
    // The visible text sits in a span the stylesheet hides below md; the icon stays.
    expect(map.querySelector(".hq-hud-btn-label")).toHaveTextContent("Bản đồ");
    expect(profile.querySelector("svg")).not.toBeNull();
  });

  it("keeps the full player name in the accessible name and in a tooltip (O20)", async () => {
    vi.mocked(usePathname).mockReturnValue("/ban-do");
    const name = "Khoa Lê Châu Đăng";
    await renderShell(<Hud />, { progress: withPlayer(name) });
    expect(await screen.findByLabelText(name)).toHaveTextContent(name);
    await userEvent.hover(screen.getByLabelText(name));
    expect(await screen.findByRole("tooltip")).toHaveTextContent(name);
  });

  it("hides the map and profile buttons on the welcome page", async () => {
    vi.mocked(usePathname).mockReturnValue("/");
    await renderShell(<Hud floating />, { progress: null });
    expect(await screen.findByText("Nhà thám hiểm")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Hồ sơ/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Bản đồ/ })).not.toBeInTheDocument();
  });

  it("renders nothing on the welcome page unless floating", async () => {
    vi.mocked(usePathname).mockReturnValue("/");
    const { container } = await renderShell(<Hud />, { progress: null });
    expect(container.querySelector("header")).toBeNull();
    expect(screen.queryByRole("button", { name: "Nhạc" })).not.toBeInTheDocument();
  });

  it("renders the floating HUD on the welcome page", async () => {
    vi.mocked(usePathname).mockReturnValue("/");
    const { container } = await renderShell(<Hud floating />, { progress: null });
    expect(await screen.findByRole("button", { name: "Nhạc" })).toBeInTheDocument();
    expect(container.querySelector("header")).not.toBeNull();
    expect(screen.getByText("0 / 300")).toBeInTheDocument();
  });

  it("renders the non-floating HUD as a glass pill on the stage column", async () => {
    vi.mocked(usePathname).mockReturnValue("/ban-do");
    const { container } = await renderShell(<Hud />, { progress: withPlayer() });
    await screen.findByText("0 / 300");
    const header = container.querySelector("header") as HTMLElement;
    expect(getComputedStyle(header).pointerEvents).toBe("none");
    const pill = header.firstElementChild as HTMLElement;
    const style = getComputedStyle(pill);
    expect(style.pointerEvents).toBe("auto");
    expect(style.maxWidth).toBe("1200px");
    expect(style.backgroundColor).toBe("var(--lh-hud-glass)");
  });
});

describe("AppFooter", () => {
  it("renders its line inside a glass pill without a top border", async () => {
    const { container } = await renderShell(<AppFooter />, { progress: null });
    const footer = container.querySelector("footer") as HTMLElement;
    expect(getComputedStyle(footer).borderTopWidth).not.toBe("1px");
    const pill = footer.firstElementChild as HTMLElement;
    expect(pill).toHaveTextContent("HỒNG HỒNG PHIÊU LƯU KÍ");
    expect(getComputedStyle(pill).maxWidth).toBe("1200px");
  });
});
