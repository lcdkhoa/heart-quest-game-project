import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ModernButton from "@/components/ModernButton";
import { mockRouter, renderShell } from "@/features/shell/shellTestUtils";
import { act, screen, userEvent, waitFor } from "../../../test/render";
import { useLeaveGuard } from "./useLeaveGuard";

function Harness({ active }: { active: boolean }) {
  const { confirmNavigate, dialog } = useLeaveGuard(active);
  return (
    <>
      <ModernButton onClick={() => confirmNavigate("/ban-do")}>đi</ModernButton>
      {dialog}
    </>
  );
}

describe("useLeaveGuard", () => {
  it("active: asks first; stay closes, leave pushes", async () => {
    const { router } = await renderShell(<Harness active />);
    await userEvent.click(screen.getByRole("button", { name: "đi" }));
    expect(screen.getByText("Thoát nhiệm vụ?")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Thoát chặng đang chơi? Tiến độ các nhiệm vụ trong chặng chưa hoàn thành có thể bị mất.",
      ),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ở lại" }));
    expect(router.push).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText("Thoát nhiệm vụ?")).not.toBeInTheDocument());
    await userEvent.click(screen.getByRole("button", { name: "đi" }));
    await userEvent.click(screen.getByRole("button", { name: "Thoát" }));
    expect(router.push).toHaveBeenCalledWith("/ban-do");
  });

  it("inactive: navigates straight away", async () => {
    const { router } = await renderShell(<Harness active={false} />);
    await userEvent.click(screen.getByRole("button", { name: "đi" }));
    expect(router.push).toHaveBeenCalledWith("/ban-do");
    expect(screen.queryByText("Thoát nhiệm vụ?")).not.toBeInTheDocument();
  });

  it("beforeunload is prevented only while active", () => {
    mockRouter();
    const fire = () => {
      const e = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(e);
      return e.defaultPrevented;
    };
    const { rerender, unmount } = renderHook(({ a }) => useLeaveGuard(a), {
      initialProps: { a: true },
    });
    expect(fire()).toBe(true);
    act(() => rerender({ a: false }));
    expect(fire()).toBe(false);
    unmount();
  });
});
