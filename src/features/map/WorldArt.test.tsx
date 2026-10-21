import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import WorldArt from "./WorldArt";

describe("WorldArt", () => {
  const defaultUnlocked = {
    chapter1: true,
    chapter2: false,
    chapter3: false,
    gate: false,
    treasure: false,
  };

  it("renders both landscape and portrait SVGs with aria-hidden", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBe(2);
    expect(svgs[0]).toHaveAttribute("aria-hidden", "true");
    expect(svgs[1]).toHaveAttribute("aria-hidden", "true");
  });

  it("includes feColorMatrix saturate filter for locked islands", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const filter = container.querySelector("filter#isle-locked-filter");
    expect(filter).toBeInTheDocument();
    const matrix = filter?.querySelector("feColorMatrix");
    expect(matrix).toHaveAttribute("type", "saturate");
    expect(matrix).toHaveAttribute("values", "0.18");
  });

  it("applies filter to locked islands and not to unlocked islands", () => {
    const { container } = render(
      <WorldArt
        vesselFill={1}
        islandsUnlocked={{
          chapter1: true,
          chapter2: true,
          chapter3: false,
          gate: false,
          treasure: false,
        }}
      />,
    );
    // Isle 1 unlocked: no filter
    const isle1 = container.querySelector(".isle-1");
    expect(isle1).not.toHaveAttribute("filter");

    // Isle 2 unlocked: no filter
    const isle2 = container.querySelector(".isle-2");
    expect(isle2).not.toHaveAttribute("filter");

    // Isle 3 locked: has filter url
    const isle3 = container.querySelector(".isle-3");
    expect(isle3).toHaveAttribute("filter", "url(#isle-locked-filter)");
  });

  it("updates vessel fill stroke-dashoffset according to vesselFill prop", () => {
    const { container, rerender } = render(
      <WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />,
    );
    // When vesselFill=0, segment 1 fill has non-zero strokeDashoffset (empty)
    const s1Fill = container.querySelector(".vessel-fill-s1");
    expect(s1Fill).toBeInTheDocument();
    expect(Number(s1Fill?.getAttribute("stroke-dashoffset"))).toBeGreaterThan(0);

    // When vesselFill=1, segment 1 fill is full (strokeDashoffset === 0)
    rerender(<WorldArt vesselFill={1} islandsUnlocked={defaultUnlocked} />);
    const s1FillAfter = container.querySelector(".vessel-fill-s1");
    expect(Number(s1FillAfter?.getAttribute("stroke-dashoffset"))).toBe(0);
  });
});
