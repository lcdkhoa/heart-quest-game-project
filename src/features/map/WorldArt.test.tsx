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

  it("renders landscape and portrait overlays with aria-hidden", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const svgs = container.querySelectorAll("svg.world");
    expect(svgs.length).toBe(2);
    expect(svgs[0]).toHaveAttribute("aria-hidden", "true");
    expect(svgs[1]).toHaveAttribute("aria-hidden", "true");
    expect(svgs[0]).toHaveAttribute("viewBox", "0 0 1200 626");
    expect(svgs[1]).toHaveAttribute("viewBox", "0 0 360 640");
  });

  it("puts each illustration behind its overlay as a decorative image", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const src = (sel: string) =>
      decodeURIComponent(container.querySelector(sel)?.getAttribute("src") ?? "");
    expect(src(".world-l img.world-art")).toContain("/images/map/ban-do-ngang.webp");
    expect(src(".world-p img.world-art")).toContain("/images/map/ban-do-doc.webp");
    container
      .querySelectorAll("img.world-art")
      .forEach((img) => expect(img).toHaveAttribute("alt", ""));
  });

  it("covers every locked island with a fog bank and clears it once unlocked", () => {
    const { container, rerender } = render(
      <WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />,
    );
    // landscape + portrait banks
    expect(container.querySelectorAll(".fog2, .fog3, .fogG, .fogT").length).toBe(8);
    const fog2 = container.querySelectorAll<SVGGElement>(".fog2");
    fog2.forEach((g) => expect(g.style.opacity).toBe("1"));
    expect(fog2[0].querySelectorAll(".cloud circle").length).toBeGreaterThan(0);

    rerender(<WorldArt vesselFill={1} islandsUnlocked={{ ...defaultUnlocked, chapter2: true }} />);
    container
      .querySelectorAll<SVGGElement>(".fog2")
      .forEach((g) => expect(g.style.opacity).toBe("0"));
    container
      .querySelectorAll<SVGGElement>(".fog3")
      .forEach((g) => expect(g.style.opacity).toBe("1"));
  });

  it("gives each layout its own cloud gradient so a hidden layout never breaks the other", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    expect(container.querySelector(".world-l radialGradient#cloud-puff-l")).not.toBeNull();
    expect(container.querySelector(".world-p radialGradient#cloud-puff-p")).not.toBeNull();
    expect(container.querySelector(".world-p .cloud")).toHaveAttribute(
      "fill",
      "url(#cloud-puff-p)",
    );
  });

  it("updates vessel fill stroke-dashoffset according to vesselFill prop", () => {
    const { container, rerender } = render(
      <WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />,
    );
    const s1Fill = container.querySelector(".v-fill-s1");
    expect(s1Fill).toBeInTheDocument();
    expect(Number(s1Fill?.getAttribute("stroke-dashoffset"))).toBeGreaterThan(0);

    rerender(<WorldArt vesselFill={1} islandsUnlocked={defaultUnlocked} />);
    container
      .querySelectorAll(".v-fill-s1")
      .forEach((p) => expect(Number(p.getAttribute("stroke-dashoffset"))).toBe(0));

    // Gate solved half-fills the last segment
    rerender(<WorldArt vesselFill={2.5} islandsUnlocked={defaultUnlocked} />);
    const s3 = container.querySelector(".v-fill-s3");
    const len = Number(s3?.getAttribute("stroke-dasharray")?.split(" ")[0]);
    expect(Number(s3?.getAttribute("stroke-dashoffset"))).toBeCloseTo(len / 2, 5);
  });

  it("renders blood vessels with 4 layers (v-out white, v-base, v-fill, v-dash) and no brown casing", () => {
    const { container } = render(<WorldArt vesselFill={0} islandsUnlocked={defaultUnlocked} />);
    const vOut = container.querySelectorAll(".v-out");
    expect(vOut.length).toBe(6);
    expect(vOut[0]).toHaveAttribute("stroke", "#FFFFFF");
    expect(vOut[0]).toHaveAttribute("stroke-width", "26");
    expect(container.querySelectorAll(".v-base").length).toBe(6);
    expect(container.querySelectorAll(".v-fill").length).toBe(6);
    expect(container.querySelectorAll(".v-dash").length).toBe(6);

    // No brown stroke casing #604214 on vessels
    expect(container.querySelectorAll('path[stroke="#604214"]').length).toBe(0);
  });
});
