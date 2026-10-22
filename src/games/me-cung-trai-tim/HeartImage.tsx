"use client";

import { Box } from "@mui/material";
import { keyframes } from "@mui/system";
import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { ChamberId } from "./content";

export type ChamberState = "glow" | "wrong";

const SRC = "/images/heart-chambers.webp";
const W = 1220;
const H = 1150;
const ZOOM = 1.18;

/**
 * Chamber outlines traced on the illustration (Chương 3 reference HTML `renderHeart`), shifted
 * by (-440, -90) to the cropped image. `n` is the number printed on the illustration and
 * (cx, cy) the zoom origin, the centre of each outline's bounding box.
 */
export const CHAMBERS: readonly { id: ChamberId; n: number; cx: number; cy: number; d: string }[] =
  [
    {
      id: "ra",
      n: 1,
      cx: 424,
      cy: 685,
      d: "M328 525 C347 492 366 530 399 528 C427 532 460 497 461 484 C488 517 495 538 513 553 C535 571 536 591 535 623 L536 700 C507 707 498 737 502 760 L510 836 C483 850 426 825 404 857 C392 877 388 886 370 863 C325 803 315 755 313 702 L313 602 C328 573 320 545 328 525 Z",
    },
    {
      id: "rv",
      n: 2,
      cx: 611,
      cy: 899,
      d: "M542 765 C569 770 599 776 639 751 C690 765 715 831 744 871 C776 915 801 950 793 1013 C786 1040 776 1048 753 1036 C644 1000 504 960 422 903 C422 875 458 853 487 856 C517 861 535 864 551 861 C540 823 529 800 542 765 Z",
    },
    {
      id: "la",
      n: 3,
      cx: 763,
      cy: 547,
      d: "M693 459 C737 434 801 454 830 492 C861 525 868 568 841 595 C814 615 810 647 802 660 C777 631 772 625 740 614 C714 602 671 619 660 607 C659 545 662 497 693 459 Z",
    },
    {
      id: "lv",
      n: 4,
      cx: 785,
      cy: 797,
      d: "M734 716 C767 714 799 689 804 671 C813 649 815 632 834 611 C854 587 869 609 870 634 C880 731 919 861 902 941 C893 994 878 1007 857 994 C810 935 763 852 729 805 C695 763 668 746 651 734 C683 734 704 725 734 716 Z",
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
      viewBox={`0 0 ${W} ${H}`}
      role="group"
      aria-label="Hình trái tim với bốn ngăn tim đánh số 1, 2, 3, 4"
      sx={{
        display: "block",
        width: "100%",
        height: "auto",
        borderRadius: 2,
        overflow: "visible",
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
            stroke={
              states[active.id] === "wrong"
                ? STROKE.wrong
                : states[active.id] === "glow"
                  ? STROKE.glow
                  : "var(--lh-relic-gold)"
            }
            strokeWidth={4}
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )}
    </Box>
  );
}
