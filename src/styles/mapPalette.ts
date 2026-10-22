/**
 * Decorative and map-specific color tokens for Heart Quest Adventure Map.
 * Brand tokens adhere to Ngôi Nhà Nhỏ design ramps (brand.config.ts).
 * Colors not present in brand ramps are defined here with PT class comments (spec §6, plan §2.2, §3).
 */
export const mapPalette = {
  // PT shadows (plan §3)
  shadow: {
    frame: "rgba(51, 48, 42, 0.55)", // PT .frame
    card: "rgba(33, 31, 27, 0.5)", // PT .card
    cardHairline: "rgba(33, 31, 27, 0.06)", // PT .card border
    sheet: "rgba(33, 31, 27, 0.55)", // PT .sheet
    plate: "rgba(51, 48, 42, 0.14)", // PT .plate
    bead: "rgba(51, 48, 42, 0.16)", // PT .bead
    say: "rgba(33, 31, 27, 0.45)", // PT .say
    hh: "rgba(51, 48, 42, 0.22)", // PT .hh-shadow
    nodeCurrent: "rgba(51, 48, 42, 0.6)", // PT .s-current .disc
    nodeCleared: "rgba(51, 48, 42, 0.5)", // PT .s-cleared .disc
  },

  // PT colors not in brand ramps (plan §3)
  special: {
    leukocyteNucleus: "#8E7CC3", // PT leukocyte nucleus
    hhInnerCenter: "#C2402A", // PT .hh-body
    hhBlush: "#F28B7B", // PT .hh-body blush
    hhEye: "#3B1A12", // PT .hh-body eye
  },

  // Sea and waves
  plasmaSea: "#FAF7F2", // Linen paper ground ("Biển huyết tương")
  wave: "#D9EAE0", // Primary 100 gentle sea ripples
  waveStroke: "#B0A997", // Neutral 400

  // Compass rose
  compass: {
    bg: "#FBF4E4", // Premium 50
    border: "#C99339", // Premium 500
    needleNorth: "#B93E22", // Accent 600 (vermillion north needle)
    needleSouth: "#1F5C43", // Primary 600 (pine green south needle)
    center: "#FBF4E4",
    text: "#1F5C43",
  },

  // Blood vessels (the paths connecting islands)
  vessel: {
    casing: "#604214", // Premium 800 dark border
    casingLight: "#FBF4E4", // Track background
    fillRed: "#B93E22", // Accent 600 flowing oxygenated blood
    dashWhite: "rgba(255, 255, 255, 0.45)", // Flow indicator white dashes
    venousBlue: "#4E88AC", // Deoxygenated blood vessel in circulation map
  },

  // Islands and terrain
  island: {
    shoal: "#FBF4E4", // Premium 50 sand shoal
    coastBlood: "#F7D9CE", // Accent 100 shore for Blood Kingdom
    coastImmune: "#D9EAE0", // Primary 100 shore for Immune Fortress
    coastHeart: "#F4CFD6", // Pinkish shore for Heart Labyrinth
    coastGate: "#E7E1D6", // Neutral shore for Final Gate
    coastTreasure: "#EDD298", // Premium 200 gold shore for Treasure

    // Foliage & earth
    grassDeep: "#1F5C43",
    grassMid: "#38795B",
    grassLight: "#5C9C7C",
    soilDark: "#521D10",
    soilMid: "#96311B",
    rock: "#B0A997",
    sand: "#F6E7C6",

    // Immune Fortress decorations
    leukocyteWhite: "#FFFFFF",
    leukocyteNucleus: "#8E7CC3", // White blood cell purple lobed nucleus

    // Heart Labyrinth decorations
    heartAortaRed: "#BE2E44",
    heartDeepRed: "#A62839",
    heartMusclePink: "#EAA7B3",
  },

  // Red blood cells (Erythrocytes) - strictly spec U8: pale center, darker rim, no nucleus
  redCell: {
    outerRim: "#B93E22", // Accent 600 dark rim
    innerCenter: "#F7D9CE", // Accent 100 pale biconcave depression
    shadow: "rgba(82, 29, 16, 0.25)",
  },

  // Hồng Hồng guide character (glossy style matching the illustrated map)
  hongHong: {
    rimLight: "#F2574A", // Rim gradient top-left
    rimDark: "#B8231D", // Rim gradient bottom-right
    rimStroke: "#8E1A15", // Outer contour
    centerLight: "#FFB3A6", // Pale biconcave depression (U8), lightest point
    centerMid: "#F78174", // Depression edge, still lighter than the rim
    centerShade: "rgba(142, 26, 21, 0.28)", // Inner lip shadow of the depression
    highlight: "#FFFFFF", // Glossy reflection
    eyeWhite: "#FFFFFF",
    eye: "#2A0F0B", // Dark pupil
    eyeSparkle: "#FFFFFF",
    blush: "#FF8FA0", // Cheek blush
    mouth: "#5A140F", // Open-smile outline / inside
    tongue: "#FF7A85",
    limb: "#9E1F19", // Arms and legs
    glove: "#FFFFFF",
    boot: "#7A2A1E",
    shadow: "rgba(122, 52, 20, 0.28)",
  },

  // Clouds and fog of war (fluffy style matching the illustrated map)
  fog: {
    white: "#FFFFFF",
    mist: "rgba(255, 255, 255, 0.92)",
    shadow: "rgba(176, 169, 151, 0.2)",
    puffShade: "#E6E1F5", // Lavender underside of illustrated clouds
    puffMid: "#F6F3FC",
    puffEdge: "rgba(160, 148, 196, 0.35)",
  },

  // Raster illustration overlays (landscape map)
  illustration: {
    labelHalo: "0 0 6px #FFF6D9, 0 0 2px #FFF6D9", // Keeps the sea label legible over the art
  },
} as const;
