import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BloodPartIcon, { type BloodPart } from "./BloodPartIcon";

describe("BloodPartIcon", () => {
  const parts: BloodPart[] = ["rbc", "wbc", "platelet", "plasma"];

  it.each(parts)("renders an aria-hidden SVG with data-part=%s", (part) => {
    const { container } = render(<BloodPartIcon part={part} />);
    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg).toHaveAttribute("data-part", part);
    expect(svg).toHaveAttribute("viewBox", "0 0 48 48");
    expect(svg).toHaveAttribute("width", "1em");
    expect(svg).toHaveAttribute("height", "1em");
  });

  it("plasma icon uses var(--lh-plasma) fill and var(--lh-plasma-stroke) stroke", () => {
    const { container } = render(<BloodPartIcon part="plasma" />);
    const droplet = container.querySelector('path[fill="var(--lh-plasma)"]');
    expect(droplet).toBeInTheDocument();
    expect(droplet).toHaveAttribute("stroke", "var(--lh-plasma-stroke)");
  });
});
