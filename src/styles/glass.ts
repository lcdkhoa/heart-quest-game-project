// Glass surface shared by the HUD, the footer and any text that sits outside a card
// (docs/specs/2026-10-23-quest-stage-design.md §3 O11). Colour comes from `--lh-hud-glass`;
// the hard drop shadow matches the toy-like depth of the HUD (art-direction skill).
//
// `backdrop-filter` is allowed only on small elements like these. Never put it, a transform,
// a filter or `will-change` on an ancestor of a `position: fixed` overlay (spec §1).
export const glassSurfaceSx = {
  borderRadius: "22px",
  backgroundColor: "var(--lh-hud-glass)",
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
  boxShadow: "0 4px 0 rgba(0,0,0,0.08)",
} as const;
