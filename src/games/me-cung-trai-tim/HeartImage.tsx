"use client";

import { Box } from "@mui/material";
import { keyframes } from "@mui/system";
import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { ChamberId } from "./content";

export type ChamberState = "glow" | "wrong";

const SRC = "/images/heart-chambers.webp";
const W = 1220;
const H = 1150;
/** Background colour of the illustration, used to pad the view around it. */
export const HEART_BG = "#f8f4f0";
// The heart spans x 196–1032, y 79–1123 of the picture; frame it with an even 40 px margin.
const VIEW = { x: 156, y: 39, w: 916, h: 1124 };
const ZOOM = 1.18;
/** Width ÷ height of the framed picture (the SVG viewBox). */
export const HEART_ASPECT = VIEW.w / VIEW.h;

/**
 * Chamber outlines traced from the illustration itself: each region is filled from inside up to
 * the drawn dark border, then widened a few pixels so the border line belongs to the chamber.
 * `n` is the number printed on the illustration and (cx, cy) the zoom origin, the centre of each
 * outline's bounding box.
 */
export const CHAMBERS: readonly { id: ChamberId; n: number; cx: number; cy: number; d: string }[] =
  [
    {
      id: "ra",
      n: 1,
      cx: 429,
      cy: 688,
      d: "M464 487 L458 490 L448 507 L429 523 L412 528 L369 528 L341 511 L333 511 L325 518 L325 529 L319 545 L319 554 L323 564 L324 609 L312 625 L311 676 L312 707 L320 772 L333 818 L345 842 L367 873 L376 883 L385 889 L393 889 L396 887 L407 863 L412 856 L426 843 L437 837 L452 833 L473 833 L488 836 L508 844 L514 844 L516 842 L516 837 L508 825 L502 810 L501 788 L505 773 L511 762 L535 734 L533 718 L533 692 L535 674 L546 622 L544 607 L540 601 L524 592 L513 579 L504 577 L500 573 L499 560 L490 548 L475 511 L470 494 Z",
    },
    {
      id: "rv",
      n: 2,
      cx: 610,
      cy: 899,
      d: "M423 912 L422 919 L427 926 L460 947 L493 963 L503 965 L522 976 L588 1000 L669 1021 L752 1035 L775 1035 L784 1033 L793 1027 L797 1019 L794 1003 L780 981 L759 955 L739 935 L699 886 L678 842 L673 826 L666 788 L654 770 L642 763 L629 764 L622 768 L607 772 L589 772 L571 769 L558 764 L550 765 L544 771 L536 786 L532 801 L532 812 L541 841 L548 854 L556 864 L557 869 L550 872 L524 864 L506 867 L492 861 L475 863 L459 870 L449 884 L434 892 Z",
    },
    {
      id: "la",
      n: 3,
      cx: 748,
      cy: 565,
      d: "M675 468 L669 475 L656 520 L651 546 L651 555 L653 559 L702 610 L733 612 L754 623 L770 639 L790 671 L793 674 L798 674 L800 670 L800 640 L807 614 L818 596 L845 571 L845 564 L841 551 L826 520 L814 503 L798 487 L776 472 L755 462 L740 457 L721 455 L695 460 Z",
    },
    {
      id: "lv",
      n: 4,
      cx: 779,
      cy: 801,
      d: "M846 610 L834 620 L824 635 L811 666 L807 690 L803 694 L797 693 L782 679 L753 658 L742 652 L735 651 L733 653 L733 659 L739 681 L738 696 L732 712 L721 724 L710 731 L700 734 L676 734 L657 728 L652 728 L650 730 L650 734 L681 772 L698 783 L727 806 L760 839 L797 891 L822 940 L841 967 L861 985 L874 991 L883 991 L887 989 L895 980 L904 954 L908 909 L907 867 L904 843 L895 807 L871 747 L865 726 L861 692 L857 622 L854 612 L852 610 Z",
    },
  ];

const zoomIn = keyframes`
  from { transform: scale(1); }
  to { transform: scale(${ZOOM}); }
`;

const STROKE: Record<ChamberState | "idle", string> = {
  idle: "transparent",
  glow: "var(--lh-feedback-success)",
  wrong: "var(--lh-feedback-error)",
};

interface HeartImageProps {
  states: Partial<Record<ChamberId, ChamberState>>;
  onSelect: (id: ChamberId) => void;
}

/**
 * Heart illustration with chambers numbered 1–4. Hovering, pressing or keyboard-focusing a
 * chamber lifts a zoomed copy of that region of the picture above the rest.
 */
export default function HeartImage({ states, onSelect }: HeartImageProps) {
  const uid = useId().replace(/:/g, "");
  const [hoverId, setHoverId] = useState<ChamberId | null>(null);
  const [focusId, setFocusId] = useState<ChamberId | null>(null);
  const wrongId = CHAMBERS.find((c) => states[c.id] === "wrong")?.id ?? null;
  const activeId = wrongId ?? hoverId ?? focusId;
  const active = CHAMBERS.find((c) => c.id === activeId);

  const onKeyDown = (e: KeyboardEvent, id: ChamberId) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(id);
    }
  };
  // A touch keeps the tapped chamber zoomed until another one is tapped.
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType !== "touch") setHoverId(null);
  };

  return (
    <Box
      component="svg"
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      role="group"
      aria-label="Hình trái tim với bốn ngăn tim đánh số 1, 2, 3, 4"
      sx={{
        display: "block",
        width: "100%",
        height: "auto",
        borderRadius: 2,
        overflow: "hidden",
        touchAction: "manipulation",
        WebkitTapHighlightColor: "transparent",
        "& .hq-hit": { cursor: "pointer", outline: "none" },
        "& .hq-zoom": {
          pointerEvents: "none",
          transform: `scale(${ZOOM})`,
          filter: "drop-shadow(0 10px 18px rgba(var(--lh-shadow-rgb), 0.35))",
          animation: `${zoomIn} 160ms ease-out`,
        },
        "@media (prefers-reduced-motion: reduce)": { "& .hq-zoom": { animation: "none" } },
      }}
    >
      <defs>
        {CHAMBERS.map((c) => (
          <clipPath key={c.id} id={`${uid}-${c.id}`}>
            <path d={c.d} />
          </clipPath>
        ))}
      </defs>
      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={HEART_BG} />
      <image href={SRC} width={W} height={H} />
      {CHAMBERS.map((c) => {
        const s = states[c.id];
        return (
          <path
            key={c.id}
            className="hq-hit"
            d={c.d}
            role="button"
            tabIndex={0}
            aria-label={`Ngăn số ${c.n}`}
            aria-pressed={s === "glow"}
            fill={s === "glow" ? "rgba(52, 211, 153, 0.22)" : "transparent"}
            stroke={STROKE[s ?? "idle"]}
            strokeWidth={4}
            vectorEffect="non-scaling-stroke"
            onClick={() => onSelect(c.id)}
            onKeyDown={(e) => onKeyDown(e, c.id)}
            onPointerEnter={() => setHoverId(c.id)}
            onPointerLeave={onLeave}
            onFocus={(e) => {
              let keyboard = true;
              try {
                keyboard = e.currentTarget.matches(":focus-visible");
              } catch {
                // jsdom and older engines lack :focus-visible; treat focus as keyboard focus.
              }
              if (keyboard) setFocusId(c.id);
            }}
            onBlur={() => setFocusId(null)}
          />
        );
      })}
      {active && (
        <g
          key={active.id}
          className="hq-zoom"
          data-testid="heart-zoom"
          data-chamber={active.id}
          style={{ transformOrigin: `${active.cx}px ${active.cy}px` }}
        >
          <image href={SRC} width={W} height={H} clipPath={`url(#${uid}-${active.id})`} />
          <path
            d={active.d}
            fill="none"
            stroke={STROKE[states[active.id] ?? "idle"]}
            strokeWidth={4}
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )}
    </Box>
  );
}
