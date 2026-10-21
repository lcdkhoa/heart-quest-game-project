import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "../../../test/render";
import { QuestCtaButton } from "./QuestCtaButton";

describe("QuestCtaButton", () => {
  it("renders label and aria-hidden lightning icon", () => {
    render(<QuestCtaButton>BƯỚC VÀO NHIỆM VỤ</QuestCtaButton>);

    const button = screen.getByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ });
    expect(button).toBeInTheDocument();

    const bolt = button.querySelector('[aria-hidden="true"]');
    expect(bolt).not.toBeNull();
    expect(bolt?.textContent).toContain("⚡");
  });

  it("handles onClick when clicked", () => {
    const handleClick = vi.fn();
    render(<QuestCtaButton onClick={handleClick}>BẮT ĐẦU</QuestCtaButton>);

    const button = screen.getByRole("button", { name: /BẮT ĐẦU/ });
    button.click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("does not trigger onClick when disabled", () => {
    const handleClick = vi.fn();
    render(
      <QuestCtaButton disabled onClick={handleClick}>
        BẮT ĐẦU
      </QuestCtaButton>,
    );

    const button = screen.getByRole("button", { name: /BẮT ĐẦU/ });
    expect(button).toBeDisabled();
    button.click();
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("forwards ref to the underlying button element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<QuestCtaButton ref={ref}>TIẾP TỤC</QuestCtaButton>);

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.tagName).toBe("BUTTON");
  });
});
