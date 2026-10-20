"use client";

import { Box } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { useReducedMotion } from "@/components/icons/useReducedMotion";

const fall = keyframes`
  0% { transform: translate3d(0, -12vh, 0) rotate(0deg); opacity: 1; }
  100% { transform: translate3d(var(--confetti-drift), 105vh, 0) rotate(540deg); opacity: 0.9; }
`;

/** Celebration pieces; deterministic spread (no Math.random) so renders are stable. */
export default function Confetti({ count }: { count: number }) {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <Box
      aria-hidden
      sx={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: (t) => t.zIndex.modal - 1,
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        <Box
          key={i}
          data-confetti
          sx={(theme) => {
            const p = (theme.vars || theme).palette;
            const colors = [
              p.primary.main,
              p.secondary.main,
              "var(--lh-relic-gold)",
              "var(--lh-blood-red)",
            ];
            const size = 8 + (i % 3) * 4;
            return {
              position: "absolute",
              top: 0,
              left: `${(i * 37 + 11) % 100}%`,
              width: size,
              height: size * 1.5,
              borderRadius: i % 2 === 0 ? "2px" : "50%",
              backgroundColor: colors[i % colors.length],
              "--confetti-drift": `${((i % 7) - 3) * 18}px`,
              animation: `${fall} ${2.4 + (i % 5) * 0.35}s ease-in ${(i % 9) * 0.14}s both`,
            };
          }}
        />
      ))}
    </Box>
  );
}
