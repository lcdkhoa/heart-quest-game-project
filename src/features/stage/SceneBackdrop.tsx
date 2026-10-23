"use client";

import { Box } from "@mui/material";
import { getImageProps } from "next/image";
import { usePathname } from "next/navigation";
import { keyframes } from "@mui/system";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/components/icons";
import { canAccess } from "@/domain/progression";
import { useProgress } from "@/storage/ProgressProvider";
import { DEFAULT_MOBILE_OBJECT_POSITION, DEFAULT_OBJECT_POSITION, SCENES } from "./sceneRegistry";
import { resolveStage, type SceneId, type StageVeil } from "./stageRoutes";

// Full-screen painted scene behind every quest screen (docs/specs/2026-10-23-quest-stage-design.md §4).
// Mounted once in the root layout so the art is fetched once and can cross-fade between routes.
// It is a sibling of the content, never an ancestor: nothing here may wrap the content in a
// transform, filter, isolation or backdrop-filter (spec §1, it would break the fixed overlays).

/** Same width as the welcome screen's portrait switch (`WelcomeForm`). */
const MOBILE_Q = "(max-width: 700px)";
/** `motion.slow` (src/styles/brand.config.ts). */
const FADE_MS = 320;
const FADE = `${FADE_MS}ms`;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeSx = {
  transition: `opacity ${FADE} ${EASE}, background-color ${FADE} ${EASE}`,
  "@media (prefers-reduced-motion: reduce)": { transitionDuration: "0s" },
} as const;

function veilColor(scene: SceneId | null, veil: StageVeil): string {
  if (scene === null || veil === "none") return "transparent";
  if (veil === "calm") return "var(--lh-veil-calm)";
  return SCENES[scene].tempBlur ? "var(--lh-veil-moment-temp)" : "var(--lh-veil-moment)";
}

export default function SceneBackdrop() {
  const pathname = usePathname();
  const state = useProgress();
  const reduced = useReducedMotion();

  // A scene shows only when the guard would let the player onto this route (O7): while the
  // store loads or access is denied there is no scene, hence no request for its image.
  const info = resolveStage(pathname);
  const target: SceneId | null =
    state.status === "ready" &&
    info.scene !== null &&
    info.route !== null &&
    canAccess(state.progress, info.route).ok
      ? info.scene
      : null;

  // `shown` is the scene on top; `leaving` is the previous one, kept underneath for the cross-fade.
  const [shown, setShown] = useState<SceneId | null>(target);
  const [leaving, setLeaving] = useState<SceneId | null>(null);
  if (target !== shown) {
    setShown(target);
    setLeaving(reduced ? null : shown);
  }

  useEffect(() => {
    if (leaving === null) return;
    const timer = setTimeout(() => setLeaving(null), FADE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  return (
    <Box
      aria-hidden
      className="no-print"
      data-testid="scene-backdrop"
      data-scene={shown ?? "none"}
      data-veil={shown === null ? "none" : info.veil}
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100lvh",
        zIndex: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {/* One keyed list (not two slots) so a layer that goes from top to leaving is moved, not remounted. */}
      {[leaving, shown].map((id) =>
        id === null ? null : (
          <SceneLayer
            key={id}
            id={id}
            visible={shown !== null}
            animate={id === shown && !reduced}
            priority={info.veil}
          />
        ),
      )}
      <Box
        data-testid="scene-veil"
        sx={{
          position: "absolute",
          inset: 0,
          backgroundColor: veilColor(shown, info.veil),
          ...fadeSx,
        }}
      />
    </Box>
  );
}

function SceneLayer({
  id,
  visible,
  animate,
  priority = "moment",
}: {
  id: SceneId;
  visible: boolean;
  /** Fade in from transparent on mount; false = already fully shown. */
  animate: boolean;
  priority?: StageVeil;
}) {
  const scene = SCENES[id];
  // Art direction: portrait art on phones when the scene has it; both sources are decorative.
  // `images.unoptimized` makes `srcSet` undefined, so fall back to `src` (as WelcomeForm does).
  const desktop = getImageProps({
    src: scene.desktop.src,
    alt: "",
    width: scene.desktop.width,
    height: scene.desktop.height,
    fetchPriority: priority === "calm" ? "auto" : "high",
    loading: "eager",
  }).props;
  const mobile = scene.mobile
    ? getImageProps({
        src: scene.mobile.src,
        alt: "",
        width: scene.mobile.width,
        height: scene.mobile.height,
      }).props
    : null;

  return (
    <Box
      data-scene-layer={id}
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        backgroundColor: scene.sky,
        opacity: visible ? 1 : 0,
        // Fade in on mount only when the scene changed; the old layer stays underneath until it ends.
        ...(animate ? { animation: `${fadeIn} ${FADE} ${EASE} both` } : {}),
        ...fadeSx,
        "@media (prefers-reduced-motion: reduce)": { transitionDuration: "0s", animation: "none" },
      }}
    >
      <Box
        component="picture"
        sx={{
          display: "block",
          width: "100%",
          height: "100%",
          "& img": {
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: scene.objectPosition ?? DEFAULT_OBJECT_POSITION,
            // Same breakpoint as the portrait <source>: the portrait art needs its own anchor.
            [`@media ${MOBILE_Q}`]: {
              objectPosition: scene.mobileObjectPosition ?? DEFAULT_MOBILE_OBJECT_POSITION,
            },
            // Temporary art only (O14): the blur lives on the image, never on an ancestor of content.
            ...(scene.tempBlur
              ? { filter: "blur(10px) saturate(1.08)", transform: "scale(1.06)" }
              : {}),
          },
        }}
      >
        {mobile ? <source media={MOBILE_Q} srcSet={mobile.srcSet ?? mobile.src} /> : null}
        {/* eslint-disable-next-line @next/next/no-img-element -- art direction needs a raw <img> inside <picture> */}
        <img {...desktop} alt="" />
      </Box>
    </Box>
  );
}
