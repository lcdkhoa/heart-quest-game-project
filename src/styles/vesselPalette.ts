/**
 * Illustration colors for the torn-vessel scene (Ch1 · nhiệm vụ 3 "Vá thành mạch").
 * Blood parts reuse the `--lh-*` blood tokens; this file only holds the anatomy
 * colors (tissue, wall, lumen, collagen, fibrin) that have no brand-ramp entry.
 * The scene paints its own ground, so these are not theme-switched.
 */
export const vesselPalette = {
  tissue: "#F4E2D8", // connective tissue outside the vessel
  tissueFibre: "#F6BBA9",
  plasma: "#F6CFC2", // lumen center
  plasmaDeep: "#EDB3A3", // lumen near the wall
  wall: "#D9826F", // vessel wall (smooth muscle layer)
  wallDark: "#B9604F", // muscle striations, endothelium outline
  endothelium: "#F6BBA9", // flattened endothelial cells
  collagen: "#E3B95C", // collagen fibres exposed at the tear
  fibrin: "#D9B45A", // fibrin threads of the clot
  bleed: "#C23B22", // escaping blood drops
  bleedDeep: "#A8301B",
  pool: "#9E2A16", // blood collected outside the tear
  tearTop: "#B8341C",
  tearBottom: "#E06A4E",
  rejectRing: "#A62839",
} as const;
