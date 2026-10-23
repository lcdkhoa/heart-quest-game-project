// Images the /ban-do server HTML preloads. Breakpoints mirror the code that renders them:
// the map painting switches at MUI `md` (900px, WorldArt), the scene backdrop at 700px (SceneBackdrop).
export interface ArtPreload {
  href: string;
  media: string;
  fetchPriority?: "high" | "low" | "auto";
}

export const MAP_ART_PRELOADS: readonly ArtPreload[] = [
  { href: "/images/map/ban-do-ngang.webp", media: "(min-width: 900px)", fetchPriority: "high" },
  { href: "/images/map/ban-do-doc.webp", media: "(max-width: 899px)" },
  // S6 scene behind the map; not locked chapter art (AC3 concerns chapter scenes only).
  { href: "/images/scenes/bien-huyet-tuong-ngang.webp", media: "(min-width: 701px)" },
  { href: "/images/scenes/bien-huyet-tuong-doc.webp", media: "(max-width: 700px)" },
];
