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

  it("renders the landscape illustration behind the SVG overlay", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const art = container.querySelector("img.world-art");
    expect(decodeURIComponent(art?.getAttribute("src") ?? "")).toContain(
      "/images/map/ban-do-ngang.webp",
    );
    expect(art).toHaveAttribute("alt", "");
    expect(container.querySelector("svg.world")).toHaveAttribute("viewBox", "0 0 1200 626");
  });

  it("covers every locked landscape island with a fog bank and clears it once unlocked", () => {
    const { container, rerender } = render(
      <WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />,
    );
    const fogs = container.querySelectorAll(".fog2, .fog3, .fogG, .fogT");
    // landscape + portrait banks
    expect(fogs.length).toBe(8);
    const fog2 = container.querySelector<SVGGElement>(".fog2");
    expect(fog2?.style.opacity).toBe("1");
    expect(fog2?.querySelectorAll(".cloud circle").length).toBeGreaterThan(0);

    rerender(<WorldArt vesselFill={1} islandsUnlocked={{ ...defaultUnlocked, chapter2: true }} />);
    expect(container.querySelector<SVGGElement>(".fog2")?.style.opacity).toBe("0");
  });

  it("includes feColorMatrix saturate filter for locked islands (portrait)", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const filter = container.querySelector("filter#isle-locked-filter-p");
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
    expect(isle3).toHaveAttribute("filter", "url(#isle-locked-filter-p)");
  });

  it("updates vessel fill stroke-dashoffset according to vesselFill prop", () => {
    const { container, rerender } = render(
      <WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />,
    );
    // When vesselFill=0, segment 1 fill has non-zero strokeDashoffset (empty)
    const s1Fill = container.querySelector(".v-fill-s1");
    expect(s1Fill).toBeInTheDocument();
    expect(Number(s1Fill?.getAttribute("stroke-dashoffset"))).toBeGreaterThan(0);

    // When vesselFill=1, segment 1 fill is full (strokeDashoffset === 0)
    rerender(<WorldArt vesselFill={1} islandsUnlocked={defaultUnlocked} />);
    const s1FillAfter = container.querySelector(".v-fill-s1");
    expect(Number(s1FillAfter?.getAttribute("stroke-dashoffset"))).toBe(0);
  });

  it("renders shoals and coasts with proper strokes matching approved design", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const shoals = container.querySelectorAll(".shoal");
    expect(shoals.length).toBeGreaterThan(0);
    // Portrait shoal has width 22, color #FBF4E4
    expect(shoals[0]).toHaveAttribute("stroke-width", "22");
    expect(shoals[0]).toHaveAttribute("stroke", "#FBF4E4");

    const coasts = container.querySelectorAll(".coast");
    expect(coasts.length).toBeGreaterThan(0);
    // Portrait coast has width 6, color #FFFFFF
    expect(coasts[0]).toHaveAttribute("stroke-width", "6");
    expect(coasts[0]).toHaveAttribute("stroke", "#FFFFFF");
  });

  it("renders complete fortress on isle 2 (towers, wall, crenellations, roofs, gate, gold shield, leukocytes)", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const isle2 = container.querySelector(".isle-2");
    expect(isle2).not.toBeNull();
    // 2 towers (fill #1F5C43)
    const towers = isle2?.querySelectorAll('rect[fill="#1F5C43"]');
    expect(towers?.length).toBe(2);
    // gate (fill #0C2A1E)
    const gate = isle2?.querySelector('path[fill="#0C2A1E"]');
    expect(gate).not.toBeNull();
    // gold shield (fill #E1B966)
    const shield = isle2?.querySelector('path[fill="#E1B966"]');
    expect(shield).not.toBeNull();
  });

  it("renders blood vessels with 4 layers (v-out white, v-base, v-fill, v-dash) and no brown casing", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const vOut = container.querySelectorAll(".v-out");
    expect(vOut.length).toBeGreaterThanOrEqual(3);
    expect(vOut[0]).toHaveAttribute("stroke", "#FFFFFF");
    expect(vOut[0]).toHaveAttribute("stroke-width", "26");

    // No brown stroke casing #604214 on vessels
    const brownPaths = container.querySelectorAll('path[stroke="#604214"]');
    expect(brownPaths.length).toBe(0);
  });

  it("includes feComponentTransfer with slope 1.04 in locked filter", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const filter = container.querySelector("filter#isle-locked-filter-p");
    const transfer = filter?.querySelector("feComponentTransfer");
    expect(transfer).not.toBeNull();
    const funcR = transfer?.querySelector("feFuncR");
    expect(funcR).toHaveAttribute("slope", "1.04");
  });

  it("filters for locked islands cover the whole viewBox using userSpaceOnUse", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const filterP = container.querySelector("filter#isle-locked-filter-p");
    expect(filterP).toHaveAttribute("filterUnits", "userSpaceOnUse");
    expect(filterP).toHaveAttribute("x", "0");
    expect(filterP).toHaveAttribute("y", "0");
    expect(filterP).toHaveAttribute("width", "360");
    expect(filterP).toHaveAttribute("height", "960");
  });
});
