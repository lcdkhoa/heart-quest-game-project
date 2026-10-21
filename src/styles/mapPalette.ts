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

  // Hồng Hồng guide character
  hongHong: {
    rimStroke: "#96311B", // Accent 700 outer contour
    bodyOuter: "#B93E22", // Accent 600 outer rim
    bodyCenter: "#E68D6F", // Accent 300 pale biconcave depression (U8)
    highlight: "#FBEEE9", // Accent 50 surface reflection
    eye: "#3B1A12", // Dark pupil
    eyeSparkle: "#FFFFFF",
    blush: "#F28B7B", // Cheerful cheek blush
    mouth: "#521D10", // Smile stroke
    limb: "#96311B", // Legs and arms
    foot: "#96311B",
    shadow: "rgba(51, 48, 42, 0.22)",
  },

  // Clouds and fog of war
  fog: {
    white: "#FFFFFF",
    mist: "rgba(255, 255, 255, 0.92)",
    shadow: "rgba(176, 169, 151, 0.2)",
  },
} as const;
