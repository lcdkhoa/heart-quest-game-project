import { describe, expect, it } from "vitest";
import { renderWithProviders, screen } from "../../../test/render";
import PageContainer from "./index";

describe("<PageContainer />", () => {
  it("renders the stage tier as one 1200 column with its children directly inside", () => {
    renderWithProviders(
      <PageContainer tier="stage">
        <p>Nội dung</p>
      </PageContainer>,
    );
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("data-tier", "stage");
    const style = getComputedStyle(main);
    expect(style.maxWidth).toBe("1200px");
    // jsdom cannot resolve calc(); assert on the emitted rules instead.
    const css = Array.from(document.querySelectorAll("style"))
      .map((el) => el.textContent ?? "")
      .join("");
    expect(css).toContain("calc(100% - 32px)");
    expect(css).toContain("calc(100% - 48px)");
    expect(screen.getByText("Nội dung").parentElement).toBe(main);
  });

  it("nests a 1000 column inside the 1200 one for the focus tier", () => {
    renderWithProviders(
      <PageContainer tier="focus">
        <p>Nội dung</p>
      </PageContainer>,
    );
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("data-tier", "focus");
    expect(getComputedStyle(main).maxWidth).toBe("1200px");
    const inner = screen.getByText("Nội dung").parentElement as HTMLElement;
    expect(inner).not.toBe(main);
    expect(inner.parentElement).toBe(main);
    expect(getComputedStyle(inner).maxWidth).toBe("1000px");
  });

  it("keeps the legacy tiers and tags them with data-tier", () => {
    renderWithProviders(<PageContainer tier="reading">x</PageContainer>);
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("data-tier", "reading");
    expect(getComputedStyle(main).maxWidth).toBe("720px");
  });

  it("forwards sx and component", () => {
    renderWithProviders(
      <PageContainer tier="focus" component="section" sx={{ textAlign: "center" }}>
        x
      </PageContainer>,
    );
    const el = document.querySelector("section[data-tier]") as HTMLElement;
    expect(getComputedStyle(el).textAlign).toBe("center");
  });
});
