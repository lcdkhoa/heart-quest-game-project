import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { ROUTE } from "./content";
import RouteLevel from "./RouteLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <RouteLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const tap = (name: string) => userEvent.click(screen.getByRole("button", { name }));

describe("RouteLevel", () => {
  it("5 correct forks complete with 50/50, 0 errors", async () => {
    const onComplete = setup();
    for (const [i, s] of ROUTE.entries()) {
      expect(screen.getByText(`🧭 NGÃ RẼ ${i + 1} / 5`)).toBeInTheDocument();
      await tap(s.to);
    }
    expect(screen.getByText(/Hồng Hồng đã hoàn thành cả hai vòng tuần hoàn/)).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 50, max: 50, errors: 0, hints: 0 });
  });

  it("each fork offers the three baseline options as buttons", () => {
    setup();
    for (const o of ROUTE[0].opts)
      expect(screen.getByRole("button", { name: o })).toBeInTheDocument();
  });

  it("a wrong choice adds an error, shows that fork's hint, stays on the fork", async () => {
    const onComplete = setup();
    await tap("Động mạch chủ");
    expect(screen.getByText(new RegExp(ROUTE[0].hint))).toBeInTheDocument();
    expect(screen.getByText("🧭 NGÃ RẼ 1 / 5")).toBeInTheDocument();
    for (const s of ROUTE) await tap(s.to);
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 50, max: 50, errors: 1, hints: 0 });
  });

  it("describes the diagram for assistive tech", () => {
    setup();
    expect(
      screen.getByRole("img", { name: "Sơ đồ hai vòng tuần hoàn máu trong cơ thể" }),
    ).toBeInTheDocument();
  });
});
