"use client";

import { Box, Typography } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { BADGE_COLORS, BADGE_KINDS, BADGE_PATHS } from "@/features/certificate/badges";

/** The doors swing open before the scroll comes out. */
const EMERGE_DELAY_MS = 900;
const FLY_MS = 2200;
/** The whole moment, ending with the scroll held still for a beat; the page navigates after it. */
export const REVEAL_MS = EMERGE_DELAY_MS + FLY_MS + 1000;

const fly = keyframes`
  0% {
    opacity: 0;
    transform: translate(var(--dx), var(--dy)) scale(.06) rotateY(0deg) rotateZ(-30deg);
  }
  12% { opacity: 1; }
  75% {
    transform: translate(0, 0) scale(1.08) rotateY(1080deg) rotateZ(6deg);
  }
  88% { transform: translate(0, 0) scale(.97) rotateY(1080deg) rotateZ(-2deg); }
  100% { opacity: 1; transform: translate(0, 0) scale(1) rotateY(1080deg) rotateZ(0deg); }
`;
const spin = keyframes`
  to { transform: rotate(360deg); }
`;
const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const shimmer = keyframes`
  0% { background-position: -160% 0; }
  100% { background-position: 260% 0; }
`;

const ROD = {
  height: 18,
  mx: -2,
  borderRadius: "9px",
  background: "linear-gradient(#a8733a, #6b4320 55%, #4a2d14)",
  boxShadow: "0 3px 6px rgba(60,35,10,.4)",
} as const;

/**
 * Full-screen moment after the gate opens: a parchment scroll spins out of the doorway
 * (`from`, viewport px) to the centre of the screen over rotating golden rays. Purely
 * presentational; the caller navigates to the certificate page once `REVEAL_MS` has passed.
 */
export default function CertificateReveal({
  from,
  name,
}: {
  from: { x: number; y: number } | null;
  name: string;
}) {
  const dx = from ? `${from.x - window.innerWidth / 2}px` : "0px";
  const dy = from ? `${from.y - window.innerHeight / 2}px` : "0px";
  return (
    <Box
      data-testid="certificate-reveal"
      role="status"
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: 1280,
        display: "grid",
        placeItems: "center",
        perspective: "1200px",
        pointerEvents: "none",
        background: "radial-gradient(circle, rgba(255,247,222,.5), rgba(58,36,10,.45) 75%)",
        animation: `${fadeIn} .6s ease-out ${EMERGE_DELAY_MS - 300}ms both`,
        "@media (prefers-reduced-motion: reduce)": {
          "&, & *": { animation: "none !important" },
        },
      }}
    >
      {/* rotating sun rays behind the scroll */}
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          width: "min(150vmin, 1100px)",
          aspectRatio: "1",
          borderRadius: "50%",
          background:
            "repeating-conic-gradient(rgba(255,226,140,.55) 0deg 8deg, transparent 8deg 22deg)",
          maskImage: "radial-gradient(circle, #000 12%, transparent 62%)",
          animation: `${spin} 14s linear infinite, ${fadeIn} 1.2s ease-out ${EMERGE_DELAY_MS + 600}ms both`,
        }}
      />
      <Box
        sx={{
          position: "relative",
          width: "min(78vw, 300px)",
          transformStyle: "preserve-3d",
          "--dx": dx,
          "--dy": dy,
          animation: `${fly} ${FLY_MS}ms cubic-bezier(.3,.7,.3,1) ${EMERGE_DELAY_MS}ms both`,
          filter: "drop-shadow(0 18px 28px rgba(60,35,10,.45))",
        }}
      >
        <Box sx={ROD} />
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            display: "grid",
            justifyItems: "center",
            gap: 1,
            px: 2.5,
            py: 3,
            mx: 1,
            textAlign: "center",
            color: BADGE_COLORS.ink,
            background: `radial-gradient(ellipse at 50% 40%, #fffaf0, ${BADGE_COLORS.paper} 60%, #ecd9a8)`,
            borderLeft: "1px solid #dcc38a",
            borderRight: "1px solid #dcc38a",
            // A glint sweeping across the parchment.
            "&::after": {
              content: '""',
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(105deg, transparent 35%, rgba(255,255,255,.75) 50%, transparent 65%)",
              backgroundSize: "60% 100%",
              backgroundRepeat: "no-repeat",
              animation: `${shimmer} 1.2s ease-in-out ${EMERGE_DELAY_MS + FLY_MS - 200}ms both`,
            },
          }}
        >
          <Typography
            component="span"
            sx={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: 13,
              letterSpacing: "0.14em",
              color: "var(--lh-blood-red)",
            }}
          >
            GIẤY CHỨNG NHẬN
          </Typography>
          <Typography component="span" sx={{ fontSize: 12, opacity: 0.8 }}>
            trao tặng nhà thám hiểm
          </Typography>
          <Typography
            component="span"
            sx={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 22,
              lineHeight: 1.2,
              overflowWrap: "anywhere",
              color: "var(--lh-relic-gold-text)",
            }}
          >
            {name}
          </Typography>
          <Box aria-hidden sx={{ display: "flex", gap: 1.25, mt: 0.5 }}>
            {BADGE_KINDS.map((kind) => (
              <svg key={kind} viewBox="-30 -30 60 60" width={26} height={26}>
                <path d={BADGE_PATHS[kind]} fill={BADGE_COLORS[kind]} />
              </svg>
            ))}
          </Box>
          <Box
            aria-hidden
            sx={{
              mt: 0.5,
              width: 40,
              height: 40,
              borderRadius: "50%",
              background: "radial-gradient(circle at 35% 30%, #e0605a, #a3231f 70%)",
              boxShadow: "inset 0 -3px 6px rgba(0,0,0,.25), 0 2px 4px rgba(80,20,10,.35)",
            }}
          />
          <Typography component="span" sx={{ fontSize: 12, fontWeight: 700 }}>
            Đang mở giấy chứng nhận…
          </Typography>
        </Box>
        <Box sx={ROD} />
      </Box>
    </Box>
  );
}
