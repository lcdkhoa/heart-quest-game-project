import { describe, expect, it } from "vitest";
import { screen, userEvent } from "../../../test/render";
import ChapterBrief from "./ChapterBrief";
import { renderShell, withPlayer } from "./shellTestUtils";

describe("ChapterBrief", () => {
  it("lists numbered levels and starts at the first unpassed one", async () => {
    const { router } = await renderShell(<ChapterBrief slug="vuong-quoc-mau" />, {
      progress: withPlayer(),
    });
    expect(await screen.findAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Giải mã tế bào")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /VƯỢT THỬ THÁCH/ }));
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/nhiem-vu-1");
  });
});
