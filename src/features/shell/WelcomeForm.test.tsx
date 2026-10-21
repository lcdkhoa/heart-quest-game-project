import { describe, expect, it } from "vitest";
import { screen, userEvent, waitFor } from "../../../test/render";
import WelcomeForm from "./WelcomeForm";
import { renderShell } from "./shellTestUtils";

describe("WelcomeForm", () => {
  it("requires a name and focuses it", async () => {
    const { router, repo } = await renderShell(<WelcomeForm />);
    await userEvent.click(await screen.findByRole("button", { name: /BẮT ĐẦU PHIÊU LƯU/ }));
    expect(screen.getByLabelText(/Tên nhà thám hiểm/)).toHaveFocus();
    expect(screen.getByText("Hãy nhập tên của bạn.")).toBeInTheDocument();
    expect(router.replace).not.toHaveBeenCalled();
    expect(await repo.load()).toBeNull();
  });

  it("submits normalized player then navigates to /ban-do", async () => {
    const { router, repo } = await renderShell(<WelcomeForm />);
    await userEvent.type(await screen.findByLabelText(/Tên nhà thám hiểm/), "  Nguyễn   Văn A ");
    await userEvent.type(screen.getByLabelText(/Lớp/), "8A1");
    await userEvent.click(screen.getByRole("button", { name: /BẮT ĐẦU PHIÊU LƯU/ }));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/ban-do"));
    expect((await repo.load())?.player).toEqual({ name: "Nguyễn Văn A", className: "8A1" });
  });

  it("uses the revised autosave copy and no 'AI' branding", async () => {
    await renderShell(<WelcomeForm />);
    expect(await screen.findByText(/Hành trình nhập vai phiêu lưu kỳ thú/)).toBeInTheDocument();
    expect(screen.getByText(/Tiến độ được lưu tự động\./)).toBeInTheDocument();
    expect(screen.queryByText(/\bAI\b/)).not.toBeInTheDocument();
  });
});
