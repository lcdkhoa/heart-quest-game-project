import { describe, expect, it } from "vitest";
import { rewardExtras } from "@/features/shell/chapterExtras";
import { renderWithProviders, screen, within } from "../../../test/render";
import { LESSONS } from "./content";
import Lessons from "./Lessons";

describe("Lessons", () => {
  it("lists the 5 lessons verbatim under the heading", () => {
    renderWithProviders(<Lessons />);
    expect(
      screen.getByRole("heading", { name: "5 BÀI HỌC CỦA BIỆT ĐỘI MIỄN DỊCH" }),
    ).toBeInTheDocument();
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((i) => i.textContent)).toEqual([...LESSONS]);
    expect(items).toHaveLength(5);
    expect(items[0]).toHaveTextContent("Da là hàng rào bảo vệ ban đầu.");
  });

  it("is registered as the chapter-2 reward extra", () => {
    expect(rewardExtras["phao-dai-mien-dich"]).toBe(Lessons);
  });
});
