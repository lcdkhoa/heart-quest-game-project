"use client";

import { Box } from "@mui/material";
import { tokens } from "@/styles/color";
import { mapPalette } from "@/styles/mapPalette";
import {
  LANDSCAPE_SEG_PATHS,
  LANDSCAPE_VESSEL_LENGTHS,
  PORTRAIT_SEG_PATHS,
  PORTRAIT_VESSEL_LENGTHS,
} from "./layout";

export interface IslandsUnlocked {
  chapter1: boolean;
  chapter2: boolean;
  chapter3: boolean;
  gate: boolean;
  treasure: boolean;
}

export interface WorldArtProps {
  vesselFill: 0 | 1 | 2 | 2.5 | 3;
  islandsUnlocked: IslandsUnlocked;
}

export default function WorldArt({ vesselFill, islandsUnlocked }: WorldArtProps) {
  // Landscape vessel offsets
  const l_s1_offset = vesselFill >= 1 ? 0 : LANDSCAPE_VESSEL_LENGTHS.s1;
  const l_s2_offset = vesselFill >= 2 ? 0 : LANDSCAPE_VESSEL_LENGTHS.s2;
  const l_s3_offset =
    vesselFill >= 3
      ? 0
      : vesselFill >= 2.5
        ? LANDSCAPE_VESSEL_LENGTHS.s3 * 0.5
        : LANDSCAPE_VESSEL_LENGTHS.s3;

  // Portrait vessel offsets
  const p_s1_offset = vesselFill >= 1 ? 0 : PORTRAIT_VESSEL_LENGTHS.s1;
  const p_s2_offset = vesselFill >= 2 ? 0 : PORTRAIT_VESSEL_LENGTHS.s2;
  const p_s3_offset =
    vesselFill >= 3
      ? 0
      : vesselFill >= 2.5
        ? PORTRAIT_VESSEL_LENGTHS.s3 * 0.5
        : PORTRAIT_VESSEL_LENGTHS.s3;

  const filterAttr = (unlocked: boolean, filterId: string) =>
    unlocked ? undefined : `url(#${filterId})`;

  const fogStyle = (gone: boolean, translateY: number) => ({
    opacity: gone ? 0 : 1,
    transform: gone ? `scale(1.14) translateY(${translateY}px)` : "none",
    transformBox: "fill-box" as const,
    transformOrigin: "center" as const,
    transition: "opacity 0.9s ease, transform 0.9s ease",
    pointerEvents: "none" as const,
  });

  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      {/* ─── Landscape Artwork (viewBox 0 0 1200 760) ─── */}
      <Box
        component="svg"
        className="world"
        viewBox="0 0 1200 760"
        aria-hidden="true"
        sx={{
          display: { xs: "none", md: "block" },
          width: "100%",
          height: "100%",
        }}
      >
        <defs>
          <filter id="isle-locked-filter">
            <feColorMatrix type="saturate" values="0.18" />
            <feComponentTransfer>
              <feFuncR type="linear" slope="1.04" />
              <feFuncG type="linear" slope="1.04" />
              <feFuncB type="linear" slope="1.04" />
            </feComponentTransfer>
          </filter>
        </defs>

        {/* 1. Waves */}
        <g>
          <path
            className="wave"
            d="M60 236q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M30 470q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M548 392q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M1120 300q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M880 704q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M600 728q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M36 718q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M1130 716q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M170 36q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M1150 40q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M640 30q8-7 16 0t16 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
        </g>

        {/* 2. Compass Rose */}
        <g transform="translate(78 96)">
          <circle r="30" fill={tokens.premium[50]} stroke={tokens.premium[500]} strokeWidth="3" />
          <path d="M0 -24L7 0 0 24-7 0z" fill={tokens.primary[600]} />
          <path d="M0 -24L7 0H-7z" fill={tokens.accent[600]} />
          <circle r="3" fill={tokens.premium[50]} />
          <text
            x="0"
            y="-38"
            className="compass-t"
            fontFamily="'Baloo 2', sans-serif"
            fontWeight="700"
            fontSize="15"
            fill={tokens.premium[800]}
            textAnchor="middle"
          >
            B
          </text>
        </g>

        {/* 3. Islands (style transition: filter 0.9s ease) */}
        {/* Vương quốc Máu */}
        <g
          className="isle isle-1"
          filter={filterAttr(islandsUnlocked.chapter1, "isle-locked-filter")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="30"
            strokeLinejoin="round"
            d="M120 520C110 440 210 395 300 405C390 412 470 430 505 500C540 570 500 660 410 690C320 720 200 705 145 650C100 610 125 570 120 520Z"
          />
          <path
            className="coast"
            fill={tokens.accent[100]}
            stroke={tokens.neutral[0]}
            strokeWidth="7"
            strokeLinejoin="round"
            d="M120 520C110 440 210 395 300 405C390 412 470 430 505 500C540 570 500 660 410 690C320 720 200 705 145 650C100 610 125 570 120 520Z"
          />
          <rect x="188" y="486" width="58" height="44" fill={tokens.accent[600]} />
          <rect x="178" y="466" width="18" height="64" fill={tokens.accent[700]} />
          <rect x="238" y="466" width="18" height="64" fill={tokens.accent[700]} />
          <rect x="178" y="458" width="5" height="9" fill={tokens.accent[700]} />
          <rect x="191" y="458" width="5" height="9" fill={tokens.accent[700]} />
          <rect x="238" y="458" width="5" height="9" fill={tokens.accent[700]} />
          <rect x="251" y="458" width="5" height="9" fill={tokens.accent[700]} />
          <path d="M208 530v-14a9 9 0 0 1 18 0v14z" fill={tokens.accent[900]} />
          <path
            className="ln sw3"
            stroke={tokens.accent[900]}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M217 486v-26"
          />
          <path d="M217 460l17 5-17 5z" fill={tokens.accent[500]} />

          {/* Red blood cells (U8: pale center, darker rim, swapped from PT) */}
          <g transform="translate(150 606) rotate(-15)">
            <ellipse rx="22" ry="13" fill={tokens.accent[600]} />
            <ellipse rx="10" ry="5" fill={tokens.accent[500]} />
          </g>
          <g transform="translate(258 656) rotate(12)">
            <ellipse rx="20" ry="12" fill={tokens.accent[600]} />
            <ellipse rx="9" ry="4.5" fill={tokens.accent[500]} />
          </g>
          <g transform="translate(418 466) rotate(-8)">
            <ellipse rx="21" ry="12" fill={tokens.accent[600]} />
            <ellipse rx="9" ry="4.5" fill={tokens.accent[500]} />
          </g>
          <g transform="translate(300 446) rotate(20)">
            <ellipse rx="17" ry="10" fill={tokens.accent[600]} />
            <ellipse rx="7" ry="3.5" fill={tokens.accent[500]} />
          </g>
          <g transform="translate(470 548) rotate(-30)">
            <ellipse rx="16" ry="9" fill={tokens.accent[600]} />
            <ellipse rx="7" ry="3.5" fill={tokens.accent[500]} />
          </g>
        </g>

        {/* Pháo đài Miễn dịch */}
        <g
          className="isle isle-2"
          filter={filterAttr(islandsUnlocked.chapter2, "isle-locked-filter")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="30"
            strokeLinejoin="round"
            d="M660 430C680 360 780 330 880 340C990 350 1090 380 1105 460C1120 540 1060 620 950 635C840 650 720 630 675 560C645 515 650 470 660 430Z"
          />
          <path
            className="coast"
            fill={tokens.primary[100]}
            stroke={tokens.neutral[0]}
            strokeWidth="7"
            strokeLinejoin="round"
            d="M660 430C680 360 780 330 880 340C990 350 1090 380 1105 460C1120 540 1060 620 950 635C840 650 720 630 675 560C645 515 650 470 660 430Z"
          />
          {/* Main wall */}
          <rect x="930" y="432" width="122" height="56" fill={tokens.primary[500]} />
          {/* Crenellations */}
          <rect x="934" y="424" width="12" height="9" fill={tokens.primary[500]} />
          <rect x="958" y="424" width="12" height="9" fill={tokens.primary[500]} />
          <rect x="1012" y="424" width="12" height="9" fill={tokens.primary[500]} />
          <rect x="1036" y="424" width="12" height="9" fill={tokens.primary[500]} />
          {/* Towers */}
          <rect x="912" y="408" width="28" height="80" fill={tokens.primary[600]} />
          <rect x="1042" y="408" width="28" height="80" fill={tokens.primary[600]} />
          {/* Roofs */}
          <path d="M908 408l18-22 18 22z" fill={tokens.primary[700]} />
          <path d="M1038 408l18-22 18 22z" fill={tokens.primary[700]} />
          {/* Flagpoles */}
          <path
            className="ln sw3"
            stroke={tokens.premium[50]}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M926 386v-16m0 0l-7-8m7 8l7-8"
          />
          <path
            className="ln sw3"
            stroke={tokens.premium[50]}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M1056 386v-16m0 0l-7-8m7 8l7-8"
          />
          {/* Gate */}
          <path d="M978 488v-18a13 13 0 0 1 26 0v18z" fill={tokens.primary[900]} />
          {/* Shield */}
          <path
            d="M991 438l11 4.5v7.5c0 7.5-5 12.5-11 15-6-2.5-11-7.5-11-15v-7.5z"
            fill={tokens.premium[300]}
          />
          {/* Leukocytes */}
          <g transform="translate(742 440)">
            <circle r="20" fill={tokens.neutral[0]} />
            <path
              d="M-10 -1c0-8 9-8 10-2 1-7 11-5 10 2-1 7-9 7-10 3-1 6-10 5-10-3z"
              fill={mapPalette.special.leukocyteNucleus}
            />
          </g>
          <g transform="translate(1010 578)">
            <circle r="17" fill={tokens.neutral[0]} />
            <path
              d="M-8 -1c0-7 7-7 8-2 1-6 9-4 8 2-1 6-8 6-8 3-1 5-8 4-8-3z"
              fill={mapPalette.special.leukocyteNucleus}
            />
          </g>
        </g>
        {/* Offshore islets */}
        <rect x="1128" y="514" width="34" height="16" rx="8" fill={tokens.primary[300]} />
        <path
          className="ln sw2"
          stroke={tokens.primary[400]}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          d="M1162 522q8-6 14 0"
        />
        <rect
          x="1112"
          y="650"
          width="30"
          height="14"
          rx="7"
          fill={tokens.primary[300]}
          transform="rotate(-20 1127 657)"
        />

        {/* Mê cung Trái tim */}
        <g
          className="isle isle-3"
          filter={filterAttr(islandsUnlocked.chapter3, "isle-locked-filter")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="30"
            strokeLinejoin="round"
            d="M250 180C250 110 340 65 440 70C540 75 630 110 640 190C650 270 580 325 470 328C360 331 270 300 252 240C246 220 250 200 250 180Z"
          />
          <path
            className="coast"
            fill={tokens.error[100]}
            stroke={tokens.neutral[0]}
            strokeWidth="7"
            strokeLinejoin="round"
            d="M250 180C250 110 340 65 440 70C540 75 630 110 640 190C650 270 580 325 470 328C360 331 270 300 252 240C246 220 250 200 250 180Z"
          />
          <path
            className="ln sw9"
            stroke={tokens.error[500]}
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M398 160C430 118 480 96 562 94"
          />
          <path
            className="ln sw9"
            stroke={tokens.info[400]}
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M322 214C286 238 276 272 300 300"
          />
          <path
            className="ln sw4"
            stroke={tokens.info[400]}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M296 252C270 250 262 236 266 222"
          />
          <g transform="translate(300 132) scale(5)">
            <path
              className="nss sw4"
              vectorEffect="non-scaling-stroke"
              strokeWidth="4"
              fill={tokens.error[200]}
              stroke={tokens.error[600]}
              d="M12 20C5 15 3 11.5 3 8.5 3 6 5 4 7.5 4c2 0 3.5 1 4.5 2.8C13 5 14.5 4 16.5 4 19 4 21 6 21 8.5c0 3-2 6.5-9 11.5z"
            />
          </g>
          <path
            className="ln sw4"
            stroke={tokens.error[600]}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M334 168h22v16h-14v14h30"
          />
          <path
            className="ln sw4"
            stroke={tokens.error[600]}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M372 166v18h16"
          />
          <path
            className="ln sw4"
            stroke={tokens.error[600]}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M350 214h28v-12"
          />
          <path
            className="ln sw4"
            stroke={tokens.error[600]}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M392 188v16"
          />
        </g>

        {/* Cửa ải cuối islet */}
        <g
          className="isle isle-g"
          filter={filterAttr(islandsUnlocked.gate, "isle-locked-filter")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="30"
            strokeLinejoin="round"
            d="M708 110C708 82 735 66 768 66C803 66 828 84 826 110C824 138 798 152 766 151C732 150 708 136 708 110Z"
          />
          <path
            className="coast"
            fill={tokens.neutral[200]}
            stroke={tokens.neutral[0]}
            strokeWidth="7"
            strokeLinejoin="round"
            d="M708 110C708 82 735 66 768 66C803 66 828 84 826 110C824 138 798 152 766 151C732 150 708 136 708 110Z"
          />
          <ellipse cx="728" cy="128" rx="9" ry="6" fill={tokens.neutral[400]} />
          <ellipse cx="806" cy="88" rx="7" ry="5" fill={tokens.neutral[400]} />
        </g>

        {/* Kho báu islet */}
        <g
          className="isle isle-t"
          filter={filterAttr(islandsUnlocked.treasure, "isle-locked-filter")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="30"
            strokeLinejoin="round"
            d="M965 150C965 105 1010 85 1050 88C1095 92 1130 115 1128 155C1126 195 1090 215 1045 213C1000 211 965 190 965 150Z"
          />
          <path
            className="coast"
            fill={tokens.premium[200]}
            stroke={tokens.neutral[0]}
            strokeWidth="7"
            strokeLinejoin="round"
            d="M965 150C965 105 1010 85 1050 88C1095 92 1130 115 1128 155C1126 195 1090 215 1045 213C1000 211 965 190 965 150Z"
          />
          <path d="M992 112l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill={tokens.premium[500]} />
          <path
            d="M1104 186l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z"
            fill={tokens.premium[500]}
          />
          <path d="M1102 108l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={tokens.premium[500]} />
        </g>

        {/* 4. Fog of War (Mây che) */}
        <g className="fog fog2" style={fogStyle(islandsUnlocked.chapter2, -14)}>
          <ellipse
            className="cloud-s"
            cx="720"
            cy="428"
            rx="90"
            ry="60"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="720" cy="420" rx="90" ry="60" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="866"
            cy="388"
            rx="112"
            ry="60"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="866" cy="380" rx="112" ry="60" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="1004"
            cy="418"
            rx="112"
            ry="66"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="1004" cy="410" rx="112" ry="66" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="764"
            cy="548"
            rx="112"
            ry="76"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="764" cy="540" rx="112" ry="76" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="924"
            cy="528"
            rx="132"
            ry="90"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="924" cy="520" rx="132" ry="90" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="1052"
            cy="568"
            rx="80"
            ry="60"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="1052" cy="560" rx="80" ry="60" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="880"
            cy="618"
            rx="112"
            ry="44"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="880" cy="610" rx="112" ry="44" fill={tokens.neutral[0]} />
        </g>
        <g className="fog fog3" style={fogStyle(islandsUnlocked.chapter3, -14)}>
          <ellipse
            className="cloud-s"
            cx="304"
            cy="158"
            rx="82"
            ry="60"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="304" cy="150" rx="82" ry="60" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="424"
            cy="118"
            rx="112"
            ry="56"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="424" cy="110" rx="112" ry="56" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="562"
            cy="148"
            rx="92"
            ry="60"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="562" cy="140" rx="92" ry="60" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="322"
            cy="268"
            rx="92"
            ry="56"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="322" cy="260" rx="92" ry="56" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="452"
            cy="248"
            rx="122"
            ry="80"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="452" cy="240" rx="122" ry="80" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="590"
            cy="258"
            rx="72"
            ry="50"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="590" cy="250" rx="72" ry="50" fill={tokens.neutral[0]} />
        </g>
        <g className="fog fogG" style={fogStyle(islandsUnlocked.gate, -14)}>
          <ellipse
            className="cloud-s"
            cx="740"
            cy="111"
            rx="50"
            ry="32"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="740" cy="105" rx="50" ry="32" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="792"
            cy="106"
            rx="46"
            ry="30"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="792" cy="100" rx="46" ry="30" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="766"
            cy="131"
            rx="60"
            ry="28"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="766" cy="125" rx="60" ry="28" fill={tokens.neutral[0]} />
        </g>
        <g className="fog fogT" style={fogStyle(islandsUnlocked.treasure, -14)}>
          <ellipse
            className="cloud-s"
            cx="1010"
            cy="146"
            rx="56"
            ry="40"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="1010" cy="140" rx="56" ry="40" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="1082"
            cy="141"
            rx="56"
            ry="38"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="1082" cy="135" rx="56" ry="38" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="1045"
            cy="186"
            rx="72"
            ry="32"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="1045" cy="180" rx="72" ry="32" fill={tokens.neutral[0]} />
        </g>

        {/* 5. Blood vessels (ON TOP OF FOG - Rule §2.3) */}
        {/* Layer 1: v-out */}
        <path
          className="v-out"
          d={LANDSCAPE_SEG_PATHS.s1}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          className="v-out"
          d={LANDSCAPE_SEG_PATHS.s2}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          className="v-out"
          d={LANDSCAPE_SEG_PATHS.s3}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="26"
          strokeLinecap="round"
        />

        {/* Layer 2: v-base */}
        <path
          className="v-base"
          d={LANDSCAPE_SEG_PATHS.s1}
          fill="none"
          stroke={tokens.neutral[200]}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          className="v-base"
          d={LANDSCAPE_SEG_PATHS.s2}
          fill="none"
          stroke={tokens.neutral[200]}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          className="v-base"
          d={LANDSCAPE_SEG_PATHS.s3}
          fill="none"
          stroke={tokens.neutral[200]}
          strokeWidth="15"
          strokeLinecap="round"
        />

        {/* Layer 3: v-fill */}
        <path
          className="v-fill v-fill-s1"
          d={LANDSCAPE_SEG_PATHS.s1}
          fill="none"
          stroke={tokens.accent[600]}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={`${LANDSCAPE_VESSEL_LENGTHS.s1} ${LANDSCAPE_VESSEL_LENGTHS.s1}`}
          strokeDashoffset={l_s1_offset}
          style={{ transition: "stroke-dashoffset 1.35s linear 0.45s" }}
        />
        <path
          className="v-fill v-fill-s2"
          d={LANDSCAPE_SEG_PATHS.s2}
          fill="none"
          stroke={tokens.accent[600]}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={`${LANDSCAPE_VESSEL_LENGTHS.s2} ${LANDSCAPE_VESSEL_LENGTHS.s2}`}
          strokeDashoffset={l_s2_offset}
          style={{ transition: "stroke-dashoffset 2s linear 0.45s" }}
        />
        <path
          className="v-fill v-fill-s3"
          d={LANDSCAPE_SEG_PATHS.s3}
          fill="none"
          stroke={tokens.accent[600]}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={`${LANDSCAPE_VESSEL_LENGTHS.s3} ${LANDSCAPE_VESSEL_LENGTHS.s3}`}
          strokeDashoffset={l_s3_offset}
          style={{ transition: "stroke-dashoffset 0.82s linear 0.45s" }}
        />

        {/* Layer 4: v-dash */}
        <path
          className="v-dash"
          d={LANDSCAPE_SEG_PATHS.s1}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="3"
          strokeDasharray="7 13"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          className="v-dash"
          d={LANDSCAPE_SEG_PATHS.s2}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="3"
          strokeDasharray="7 13"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          className="v-dash"
          d={LANDSCAPE_SEG_PATHS.s3}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="3"
          strokeDasharray="7 13"
          strokeLinecap="round"
          opacity="0.9"
        />
      </Box>

      {/* ─── Portrait Artwork (viewBox 0 0 360 960) ─── */}
      <Box
        component="svg"
        className="world"
        viewBox="0 0 360 960"
        aria-hidden="true"
        sx={{
          display: { xs: "block", md: "none" },
          width: "100%",
          maxWidth: "560px",
          height: "100%",
          mx: "auto",
        }}
      >
        <defs>
          <filter id="isle-locked-filter-p">
            <feColorMatrix type="saturate" values="0.18" />
            <feComponentTransfer>
              <feFuncR type="linear" slope="1.04" />
              <feFuncG type="linear" slope="1.04" />
              <feFuncB type="linear" slope="1.04" />
            </feComponentTransfer>
          </filter>
        </defs>

        {/* Waves */}
        <g>
          <path
            className="wave"
            d="M20 380q7-6 14 0t14 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M300 660q7-6 14 0t14 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M190 150q7-6 14 0t14 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M300 380q7-6 14 0t14 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M14 140q7-6 14 0t14 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M160 30q7-6 14 0t14 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            className="wave"
            d="M40 950q7-6 14 0t14 0"
            fill="none"
            stroke={tokens.premium[400]}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.5"
          />
        </g>

        {/* Compass */}
        <g transform="translate(330 44)">
          <circle r="20" fill={tokens.premium[50]} stroke={tokens.premium[500]} strokeWidth="2" />
          <path d="M0 -16L5 0 0 16-5 0z" fill={tokens.primary[600]} />
          <path d="M0 -16L5 0H-5z" fill={tokens.accent[600]} />
          <text
            x="0"
            y="-25"
            className="compass-t"
            fontFamily="'Baloo 2', sans-serif"
            fontWeight="700"
            fontSize="13"
            fill={tokens.premium[800]}
            textAnchor="middle"
          >
            B
          </text>
        </g>

        {/* Vương quốc Máu (Portrait) */}
        <g
          className="isle isle-1"
          filter={filterAttr(islandsUnlocked.chapter1, "isle-locked-filter-p")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="22"
            strokeLinejoin="round"
            d="M30 800C25 740 100 705 180 708C270 712 340 740 342 810C345 880 300 935 200 940C100 945 35 900 30 800Z"
          />
          <path
            className="coast"
            fill={tokens.accent[100]}
            stroke={tokens.neutral[0]}
            strokeWidth="6"
            strokeLinejoin="round"
            d="M30 800C25 740 100 705 180 708C270 712 340 740 342 810C345 880 300 935 200 940C100 945 35 900 30 800Z"
          />
          <g transform="translate(70 775) scale(.62) translate(-217 -495)">
            <rect x="188" y="486" width="58" height="44" fill={tokens.accent[600]} />
            <rect x="178" y="466" width="18" height="64" fill={tokens.accent[700]} />
            <rect x="238" y="466" width="18" height="64" fill={tokens.accent[700]} />
            <path d="M208 530v-14a9 9 0 0 1 18 0v14z" fill={tokens.accent[900]} />
            <path
              className="ln sw3"
              stroke={tokens.accent[900]}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              d="M217 486v-26"
            />
            <path d="M217 460l17 5-17 5z" fill={tokens.accent[500]} />
          </g>
          {/* 4 red cells (swapped per U8) */}
          <g transform="translate(262 790) rotate(-15)">
            <ellipse rx="18" ry="11" fill={tokens.accent[600]} />
            <ellipse rx="8" ry="4" fill={tokens.accent[500]} />
          </g>
          <g transform="translate(300 860) rotate(12)">
            <ellipse rx="16" ry="10" fill={tokens.accent[600]} />
            <ellipse rx="7" ry="3.5" fill={tokens.accent[500]} />
          </g>
          <g transform="translate(262 912) rotate(-8)">
            <ellipse rx="15" ry="9" fill={tokens.accent[600]} />
            <ellipse rx="7" ry="3.5" fill={tokens.accent[500]} />
          </g>
          <g transform="translate(56 870) rotate(20)">
            <ellipse rx="15" ry="9" fill={tokens.accent[600]} />
            <ellipse rx="7" ry="3.5" fill={tokens.accent[500]} />
          </g>
        </g>

        {/* Pháo đài Miễn dịch (Portrait) */}
        <g
          className="isle isle-2"
          filter={filterAttr(islandsUnlocked.chapter2, "isle-locked-filter-p")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="22"
            strokeLinejoin="round"
            d="M40 480C45 420 120 392 200 395C280 398 340 430 338 500C336 570 290 615 200 618C110 621 38 570 40 480Z"
          />
          <path
            className="coast"
            fill={tokens.primary[100]}
            stroke={tokens.neutral[0]}
            strokeWidth="6"
            strokeLinejoin="round"
            d="M40 480C45 420 120 392 200 395C280 398 340 430 338 500C336 570 290 615 200 618C110 621 38 570 40 480Z"
          />
          <g transform="translate(278 468) scale(.6) translate(-990 -440)">
            <rect x="930" y="432" width="122" height="56" fill={tokens.primary[500]} />
            <rect x="912" y="408" width="28" height="80" fill={tokens.primary[600]} />
            <rect x="1042" y="408" width="28" height="80" fill={tokens.primary[600]} />
            <path d="M908 408l18-22 18 22z" fill={tokens.primary[700]} />
            <path d="M1038 408l18-22 18 22z" fill={tokens.primary[700]} />
            <path
              className="ln sw3"
              stroke={tokens.premium[50]}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              d="M926 386v-16m0 0l-7-8m7 8l7-8"
            />
            <path
              className="ln sw3"
              stroke={tokens.premium[50]}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              d="M1056 386v-16m0 0l-7-8m7 8l7-8"
            />
            <path d="M978 488v-18a13 13 0 0 1 26 0v18z" fill={tokens.primary[900]} />
            <path
              d="M991 438l11 4.5v7.5c0 7.5-5 12.5-11 15-6-2.5-11-7.5-11-15v-7.5z"
              fill={tokens.premium[300]}
            />
          </g>
          {/* Leukocytes */}
          <g transform="translate(84 560)">
            <circle r="16" fill={tokens.neutral[0]} />
            <path
              d="M-8 -1c0-7 7-7 8-2 1-6 9-4 8 2-1 6-8 6-8 3-1 5-8 4-8-3z"
              fill={mapPalette.special.leukocyteNucleus}
            />
          </g>
          <g transform="translate(290 572)">
            <circle r="14" fill={tokens.neutral[0]} />
            <path
              d="M-7 -1c0-6 6-6 7-2 1-5 8-3 7 2-1 5-7 5-7 2-1 4-7 3-7-2z"
              fill={mapPalette.special.leukocyteNucleus}
            />
          </g>
        </g>
        <rect x="8" y="640" width="28" height="13" rx="6.5" fill={tokens.primary[300]} />

        {/* Mê cung Trái tim (Portrait) */}
        <g
          className="isle isle-3"
          filter={filterAttr(islandsUnlocked.chapter3, "isle-locked-filter-p")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="22"
            strokeLinejoin="round"
            d="M30 255C32 195 100 162 180 164C260 166 330 195 328 262C326 325 270 352 180 352C90 352 28 320 30 255Z"
          />
          <path
            className="coast"
            fill={tokens.error[100]}
            stroke={tokens.neutral[0]}
            strokeWidth="6"
            strokeLinejoin="round"
            d="M30 255C32 195 100 162 180 164C260 166 330 195 328 262C326 325 270 352 180 352C90 352 28 320 30 255Z"
          />
          <path
            className="ln sw7"
            stroke={tokens.error[500]}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M282 246C298 226 306 206 300 186"
          />
          <path
            className="ln sw7"
            stroke={tokens.info[400]}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M236 296C220 316 214 330 220 344"
          />
          <g transform="translate(258 268) scale(.7) translate(-360 -195)">
            <g transform="translate(300 132) scale(5)">
              <path
                className="nss sw3"
                vectorEffect="non-scaling-stroke"
                strokeWidth="3"
                fill={tokens.error[200]}
                stroke={tokens.error[600]}
                d="M12 20C5 15 3 11.5 3 8.5 3 6 5 4 7.5 4c2 0 3.5 1 4.5 2.8C13 5 14.5 4 16.5 4 19 4 21 6 21 8.5c0 3-2 6.5-9 11.5z"
              />
            </g>
            <path
              className="ln sw4"
              stroke={tokens.error[600]}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              d="M334 168h22v16h-14v14h30"
            />
            <path
              className="ln sw4"
              stroke={tokens.error[600]}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              d="M372 166v18h16"
            />
            <path
              className="ln sw4"
              stroke={tokens.error[600]}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              d="M350 214h28v-12"
            />
            <path
              className="ln sw4"
              stroke={tokens.error[600]}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              d="M392 188v16"
            />
          </g>
        </g>

        {/* Cửa ải cuối (Portrait) */}
        <g
          className="isle isle-g"
          filter={filterAttr(islandsUnlocked.gate, "isle-locked-filter-p")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="22"
            strokeLinejoin="round"
            d="M205 115C205 91 225 79 250 79C276 79 294 93 293 115C292 137 272 149 249 148C224 147 205 135 205 115Z"
          />
          <path
            className="coast"
            fill={tokens.neutral[200]}
            stroke={tokens.neutral[0]}
            strokeWidth="6"
            strokeLinejoin="round"
            d="M205 115C205 91 225 79 250 79C276 79 294 93 293 115C292 137 272 149 249 148C224 147 205 135 205 115Z"
          />
        </g>

        {/* Kho báu (Portrait) */}
        <g
          className="isle isle-t"
          filter={filterAttr(islandsUnlocked.treasure, "isle-locked-filter-p")}
          style={{ transition: "filter 0.9s ease" }}
        >
          <path
            className="shoal"
            fill={tokens.premium[50]}
            stroke={tokens.premium[50]}
            strokeWidth="22"
            strokeLinejoin="round"
            d="M30 72C30 42 55 28 85 30C117 32 140 48 139 74C138 100 115 114 85 113C55 112 30 100 30 72Z"
          />
          <path
            className="coast"
            fill={tokens.premium[200]}
            stroke={tokens.neutral[0]}
            strokeWidth="6"
            strokeLinejoin="round"
            d="M30 72C30 42 55 28 85 30C117 32 140 48 139 74C138 100 115 114 85 113C55 112 30 100 30 72Z"
          />
          <path d="M44 48l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" fill={tokens.premium[500]} />
          <path d="M126 96l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={tokens.premium[500]} />
        </g>

        {/* Fog (Portrait) */}
        <g className="fog fog2" style={fogStyle(islandsUnlocked.chapter2, -12)}>
          <ellipse
            className="cloud-s"
            cx="100"
            cy="456"
            rx="80"
            ry="55"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="100" cy="450" rx="80" ry="55" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="220"
            cy="436"
            rx="100"
            ry="50"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="220" cy="430" rx="100" ry="50" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="296"
            cy="486"
            rx="60"
            ry="60"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="296" cy="480" rx="60" ry="60" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="190"
            cy="506"
            rx="120"
            ry="60"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="190" cy="500" rx="120" ry="60" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="110"
            cy="566"
            rx="90"
            ry="60"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="110" cy="560" rx="90" ry="60" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="236"
            cy="572"
            rx="110"
            ry="58"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="236" cy="566" rx="110" ry="58" fill={tokens.neutral[0]} />
        </g>
        <g className="fog fog3" style={fogStyle(islandsUnlocked.chapter3, -12)}>
          <ellipse
            className="cloud-s"
            cx="90"
            cy="226"
            rx="70"
            ry="50"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="90" cy="220" rx="70" ry="50" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="200"
            cy="206"
            rx="100"
            ry="45"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="200" cy="200" rx="100" ry="45" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="290"
            cy="246"
            rx="55"
            ry="50"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="290" cy="240" rx="55" ry="50" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="180"
            cy="276"
            rx="120"
            ry="55"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="180" cy="270" rx="120" ry="55" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="100"
            cy="316"
            rx="80"
            ry="45"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="100" cy="310" rx="80" ry="45" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="226"
            cy="316"
            rx="100"
            ry="45"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="226" cy="310" rx="100" ry="45" fill={tokens.neutral[0]} />
        </g>
        <g className="fog fogG" style={fogStyle(islandsUnlocked.gate, -12)}>
          <ellipse
            className="cloud-s"
            cx="226"
            cy="114"
            rx="42"
            ry="28"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="226" cy="108" rx="42" ry="28" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="272"
            cy="110"
            rx="38"
            ry="26"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="272" cy="104" rx="38" ry="26" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="249"
            cy="134"
            rx="52"
            ry="24"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="249" cy="128" rx="52" ry="24" fill={tokens.neutral[0]} />
        </g>
        <g className="fog fogT" style={fogStyle(islandsUnlocked.treasure, -12)}>
          <ellipse className="cloud-s" cx="60" cy="70" rx="46" ry="32" fill={tokens.neutral[200]} />
          <ellipse className="cloud" cx="60" cy="64" rx="46" ry="32" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="112"
            cy="68"
            rx="44"
            ry="30"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="112" cy="62" rx="44" ry="30" fill={tokens.neutral[0]} />
          <ellipse
            className="cloud-s"
            cx="85"
            cy="100"
            rx="58"
            ry="26"
            fill={tokens.neutral[200]}
          />
          <ellipse className="cloud" cx="85" cy="94" rx="58" ry="26" fill={tokens.neutral[0]} />
        </g>

        {/* Blood vessels (Portrait, ON TOP OF FOG) */}
        {/* Layer 1: v-out */}
        <path
          className="v-out"
          d={PORTRAIT_SEG_PATHS.s1}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          className="v-out"
          d={PORTRAIT_SEG_PATHS.s2}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          className="v-out"
          d={PORTRAIT_SEG_PATHS.s3}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="22"
          strokeLinecap="round"
        />

        {/* Layer 2: v-base */}
        <path
          className="v-base"
          d={PORTRAIT_SEG_PATHS.s1}
          fill="none"
          stroke={tokens.neutral[200]}
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          className="v-base"
          d={PORTRAIT_SEG_PATHS.s2}
          fill="none"
          stroke={tokens.neutral[200]}
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          className="v-base"
          d={PORTRAIT_SEG_PATHS.s3}
          fill="none"
          stroke={tokens.neutral[200]}
          strokeWidth="13"
          strokeLinecap="round"
        />

        {/* Layer 3: v-fill */}
        <path
          className="v-fill v-fill-s1"
          d={PORTRAIT_SEG_PATHS.s1}
          fill="none"
          stroke={tokens.accent[600]}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${PORTRAIT_VESSEL_LENGTHS.s1} ${PORTRAIT_VESSEL_LENGTHS.s1}`}
          strokeDashoffset={p_s1_offset}
          style={{ transition: "stroke-dashoffset 1.35s linear 0.45s" }}
        />
        <path
          className="v-fill v-fill-s2"
          d={PORTRAIT_SEG_PATHS.s2}
          fill="none"
          stroke={tokens.accent[600]}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${PORTRAIT_VESSEL_LENGTHS.s2} ${PORTRAIT_VESSEL_LENGTHS.s2}`}
          strokeDashoffset={p_s2_offset}
          style={{ transition: "stroke-dashoffset 2s linear 0.45s" }}
        />
        <path
          className="v-fill v-fill-s3"
          d={PORTRAIT_SEG_PATHS.s3}
          fill="none"
          stroke={tokens.accent[600]}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${PORTRAIT_VESSEL_LENGTHS.s3} ${PORTRAIT_VESSEL_LENGTHS.s3}`}
          strokeDashoffset={p_s3_offset}
          style={{ transition: "stroke-dashoffset 0.82s linear 0.45s" }}
        />

        {/* Layer 4: v-dash */}
        <path
          className="v-dash"
          d={PORTRAIT_SEG_PATHS.s1}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="2.5"
          strokeDasharray="6 11"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          className="v-dash"
          d={PORTRAIT_SEG_PATHS.s2}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="2.5"
          strokeDasharray="6 11"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          className="v-dash"
          d={PORTRAIT_SEG_PATHS.s3}
          fill="none"
          stroke={tokens.neutral[0]}
          strokeWidth="2.5"
          strokeDasharray="6 11"
          strokeLinecap="round"
          opacity="0.9"
        />
      </Box>
    </Box>
  );
}
