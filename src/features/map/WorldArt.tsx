"use client";

import { Box } from "@mui/material";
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
  // Landscape offsets
  const l_s1_offset = vesselFill >= 1 ? 0 : LANDSCAPE_VESSEL_LENGTHS.s1;
  const l_s2_offset = vesselFill >= 2 ? 0 : LANDSCAPE_VESSEL_LENGTHS.s2;
  const l_s3_offset =
    vesselFill >= 3
      ? 0
      : vesselFill >= 2.5
        ? LANDSCAPE_VESSEL_LENGTHS.s3 * 0.5
        : LANDSCAPE_VESSEL_LENGTHS.s3;

  // Portrait offsets
  const p_s1_offset = vesselFill >= 1 ? 0 : PORTRAIT_VESSEL_LENGTHS.s1;
  const p_s2_offset = vesselFill >= 2 ? 0 : PORTRAIT_VESSEL_LENGTHS.s2;
  const p_s3_offset =
    vesselFill >= 3
      ? 0
      : vesselFill >= 2.5
        ? PORTRAIT_VESSEL_LENGTHS.s3 * 0.5
        : PORTRAIT_VESSEL_LENGTHS.s3;

  const filterAttr = (unlocked: boolean) => (unlocked ? undefined : "url(#isle-locked-filter)");

  const fogStyle = (gone: boolean) => ({
    opacity: gone ? 0 : 1,
    transform: gone ? "scale(1.14) translateY(-14px)" : "none",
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
      {/* ─── Landscape Artwork (viewBox 1200x760) ─── */}
      <Box
        component="svg"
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
          </filter>
        </defs>

        {/* Sea ripples */}
        <g
          stroke={mapPalette.waveStroke}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.65"
        >
          <path d="M60 236q8-7 16 0t16 0" />
          <path d="M30 470q8-7 16 0t16 0" />
          <path d="M548 392q8-7 16 0t16 0" />
          <path d="M1120 300q8-7 16 0t16 0" />
          <path d="M880 704q8-7 16 0t16 0" />
          <path d="M600 728q8-7 16 0t16 0" />
          <path d="M36 718q8-7 16 0t16 0" />
          <path d="M1130 716q8-7 16 0t16 0" />
          <path d="M170 36q8-7 16 0t16 0" />
          <path d="M1150 40q8-7 16 0t16 0" />
          <path d="M640 30q8-7 16 0t16 0" />
        </g>

        {/* Compass Rose */}
        <g transform="translate(78 96)">
          <circle
            r="30"
            fill={mapPalette.compass.bg}
            stroke={mapPalette.compass.border}
            strokeWidth="3"
          />
          <path d="M0 -24 L7 0 L0 24 L-7 0 Z" fill={mapPalette.compass.needleSouth} />
          <path d="M0 -24 L7 0 H-7 Z" fill={mapPalette.compass.needleNorth} />
          <circle r="3" fill={mapPalette.compass.center} />
          <text
            x="0"
            y="-38"
            textAnchor="middle"
            fill={mapPalette.compass.text}
            fontSize="14"
            fontWeight="bold"
            fontFamily="'Baloo 2', sans-serif"
          >
            B
          </text>
        </g>

        {/* ─── Isle 1: Vương quốc Máu ─── */}
        <g className="isle-1" filter={filterAttr(islandsUnlocked.chapter1)}>
          <path
            fill={mapPalette.island.shoal}
            d="M120 520C110 440 210 395 300 405C390 412 470 430 505 500C540 570 500 660 410 690C320 720 200 705 145 650C100 610 125 570 120 520Z"
          />
          <path
            fill={mapPalette.island.coastBlood}
            d="M120 520C110 440 210 395 300 405C390 412 470 430 505 500C540 570 500 660 410 690C320 720 200 705 145 650C100 610 125 570 120 520Z"
          />
          {/* Blood fortress blocks */}
          <rect x="188" y="486" width="58" height="44" fill={mapPalette.island.heartDeepRed} />
          <rect x="178" y="466" width="18" height="64" fill={mapPalette.island.soilMid} />
          <rect x="238" y="466" width="18" height="64" fill={mapPalette.island.soilMid} />
          <path stroke={mapPalette.island.soilDark} strokeWidth="3" d="M217 486 v-26" />

          {/* Spec U8: Decorative red cells with pale center and darker rim, no platelets */}
          <g transform="translate(150 606) rotate(-15)">
            <ellipse rx="22" ry="13" fill={mapPalette.redCell.outerRim} />
            <ellipse rx="10" ry="5" fill={mapPalette.redCell.innerCenter} />
          </g>
          <g transform="translate(258 656) rotate(12)">
            <ellipse rx="20" ry="12" fill={mapPalette.redCell.outerRim} />
            <ellipse rx="9" ry="4.5" fill={mapPalette.redCell.innerCenter} />
          </g>
          <g transform="translate(418 466) rotate(-8)">
            <ellipse rx="21" ry="12" fill={mapPalette.redCell.outerRim} />
            <ellipse rx="9" ry="4.5" fill={mapPalette.redCell.innerCenter} />
          </g>
          <g transform="translate(300 446) rotate(20)">
            <ellipse rx="17" ry="10" fill={mapPalette.redCell.outerRim} />
            <ellipse rx="7" ry="3.5" fill={mapPalette.redCell.innerCenter} />
          </g>
          <g transform="translate(470 548) rotate(-30)">
            <ellipse rx="16" ry="9" fill={mapPalette.redCell.outerRim} />
            <ellipse rx="7" ry="3.5" fill={mapPalette.redCell.innerCenter} />
          </g>
        </g>

        {/* ─── Isle 2: Pháo đài Miễn dịch ─── */}
        <g className="isle-2" filter={filterAttr(islandsUnlocked.chapter2)}>
          <path
            fill={mapPalette.island.shoal}
            d="M660 430C680 360 780 330 880 340C990 350 1090 380 1105 460C1120 540 1060 620 950 635C840 650 720 630 675 560C645 515 650 470 660 430Z"
          />
          <path
            fill={mapPalette.island.coastImmune}
            d="M660 430C680 360 780 330 880 340C990 350 1090 380 1105 460C1120 540 1060 620 950 635C840 650 720 630 675 560C645 515 650 470 660 430Z"
          />
          {/* Fortress walls */}
          <rect x="910" y="386" width="160" height="42" fill={mapPalette.island.grassDeep} />
          <path
            stroke={mapPalette.island.shoal}
            strokeWidth="3"
            d="M926 386v-16m0 0l-7-8m7 8l7-8"
          />
          <path
            stroke={mapPalette.island.shoal}
            strokeWidth="3"
            d="M1056 386v-16m0 0l-7-8m7 8l7-8"
          />

          {/* Leukocytes with purple multi-lobed nucleus */}
          <g transform="translate(742 440)">
            <circle r="20" fill={mapPalette.island.leukocyteWhite} />
            <path
              d="M-10 -1c0-8 9-8 10-2 1-7 11-5 10 2-1 7-9 7-10 3-1 6-10 5-10-3z"
              fill={mapPalette.island.leukocyteNucleus}
            />
          </g>
          <g transform="translate(1010 578)">
            <circle r="17" fill={mapPalette.island.leukocyteWhite} />
            <path
              d="M-8 -1c0-7 7-7 8-2 1-6 9-4 8 2-1 6-8 6-8 3-1 5-8 4-8-3z"
              fill={mapPalette.island.leukocyteNucleus}
            />
          </g>
          <path stroke={mapPalette.island.grassLight} strokeWidth="2" d="M1162 522q8-6 14 0" />
        </g>

        {/* ─── Isle 3: Mê cung Trái tim ─── */}
        <g className="isle-3" filter={filterAttr(islandsUnlocked.chapter3)}>
          <path
            fill={mapPalette.island.shoal}
            d="M250 180C250 110 340 65 440 70C540 75 630 110 640 190C650 270 580 325 470 328C360 331 270 300 252 240C246 220 250 200 250 180Z"
          />
          <path
            fill={mapPalette.island.coastHeart}
            d="M250 180C250 110 340 65 440 70C540 75 630 110 640 190C650 270 580 325 470 328C360 331 270 300 252 240C246 220 250 200 250 180Z"
          />
          {/* Aorta / Venous Vessels */}
          <path
            stroke={mapPalette.island.heartAortaRed}
            strokeWidth="9"
            fill="none"
            d="M398 160C430 118 480 96 562 94"
          />
          <path
            stroke={mapPalette.vessel.venousBlue}
            strokeWidth="9"
            fill="none"
            d="M322 214C286 238 276 272 300 300"
          />
          <path
            stroke={mapPalette.vessel.venousBlue}
            strokeWidth="4"
            fill="none"
            d="M296 252C270 250 262 236 266 222"
          />

          {/* Heart Emblem */}
          <g transform="translate(300 132) scale(5)">
            <path
              fill={mapPalette.island.heartMusclePink}
              stroke={mapPalette.island.heartDeepRed}
              strokeWidth="1"
              d="M12 20C5 15 3 11.5 3 8.5 3 6 5 4 7.5 4c2 0 3.5 1 4.5 2.8C13 5 14.5 4 16.5 4 19 4 21 6 21 8.5c0 3-2 6.5-9 11.5z"
            />
          </g>

          {/* Labyrinth corridors */}
          <path
            stroke={mapPalette.island.heartDeepRed}
            strokeWidth="4"
            fill="none"
            d="M334 168h22v16h-14v14h30"
          />
          <path
            stroke={mapPalette.island.heartDeepRed}
            strokeWidth="4"
            fill="none"
            d="M372 166v18h16"
          />
          <path
            stroke={mapPalette.island.heartDeepRed}
            strokeWidth="4"
            fill="none"
            d="M350 214h28v-12"
          />
          <path
            stroke={mapPalette.island.heartDeepRed}
            strokeWidth="4"
            fill="none"
            d="M392 188v16"
          />
        </g>

        {/* ─── Isle G: Cửa ải cuối ─── */}
        <g className="isle-g" filter={filterAttr(islandsUnlocked.gate)}>
          <path
            fill={mapPalette.island.shoal}
            d="M708 110C708 82 735 66 768 66C803 66 828 84 826 110C824 138 798 152 766 151C732 150 708 136 708 110Z"
          />
          <path
            fill={mapPalette.island.coastGate}
            d="M708 110C708 82 735 66 768 66C803 66 828 84 826 110C824 138 798 152 766 151C732 150 708 136 708 110Z"
          />
        </g>

        {/* ─── Isle T: Kho báu Sự sống ─── */}
        <g className="isle-t" filter={filterAttr(islandsUnlocked.treasure)}>
          <path
            fill={mapPalette.island.shoal}
            d="M965 150C965 105 1010 85 1050 88C1095 92 1130 115 1128 155C1126 195 1090 215 1045 213C1000 211 965 190 965 150Z"
          />
          <path
            fill={mapPalette.island.coastTreasure}
            d="M965 150C965 105 1010 85 1050 88C1095 92 1130 115 1128 155C1126 195 1090 215 1045 213C1000 211 965 190 965 150Z"
          />
        </g>

        {/* ─── Blood Vessels ─── */}
        {/* Outlines */}
        <path
          d={LANDSCAPE_SEG_PATHS.s1}
          fill="none"
          stroke={mapPalette.vessel.casing}
          strokeWidth="23"
          strokeLinecap="round"
        />
        <path
          d={LANDSCAPE_SEG_PATHS.s2}
          fill="none"
          stroke={mapPalette.vessel.casing}
          strokeWidth="23"
          strokeLinecap="round"
        />
        <path
          d={LANDSCAPE_SEG_PATHS.s3}
          fill="none"
          stroke={mapPalette.vessel.casing}
          strokeWidth="23"
          strokeLinecap="round"
        />

        {/* Inner track */}
        <path
          d={LANDSCAPE_SEG_PATHS.s1}
          fill="none"
          stroke={mapPalette.vessel.casingLight}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d={LANDSCAPE_SEG_PATHS.s2}
          fill="none"
          stroke={mapPalette.vessel.casingLight}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d={LANDSCAPE_SEG_PATHS.s3}
          fill="none"
          stroke={mapPalette.vessel.casingLight}
          strokeWidth="15"
          strokeLinecap="round"
        />

        {/* Blood Fill Layers */}
        <path
          className="vessel-fill-s1"
          d={LANDSCAPE_SEG_PATHS.s1}
          fill="none"
          stroke={mapPalette.vessel.fillRed}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={`${LANDSCAPE_VESSEL_LENGTHS.s1} ${LANDSCAPE_VESSEL_LENGTHS.s1}`}
          strokeDashoffset={l_s1_offset}
          style={{ transition: "stroke-dashoffset 1.35s linear 0.45s" }}
        />
        <path
          className="vessel-fill-s2"
          d={LANDSCAPE_SEG_PATHS.s2}
          fill="none"
          stroke={mapPalette.vessel.fillRed}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={`${LANDSCAPE_VESSEL_LENGTHS.s2} ${LANDSCAPE_VESSEL_LENGTHS.s2}`}
          strokeDashoffset={l_s2_offset}
          style={{ transition: "stroke-dashoffset 2s linear 0.45s" }}
        />
        <path
          className="vessel-fill-s3"
          d={LANDSCAPE_SEG_PATHS.s3}
          fill="none"
          stroke={mapPalette.vessel.fillRed}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={`${LANDSCAPE_VESSEL_LENGTHS.s3} ${LANDSCAPE_VESSEL_LENGTHS.s3}`}
          strokeDashoffset={l_s3_offset}
          style={{ transition: "stroke-dashoffset 0.82s linear 0.45s" }}
        />

        {/* Dash lines */}
        <path
          d={LANDSCAPE_SEG_PATHS.s1}
          fill="none"
          stroke={mapPalette.vessel.dashWhite}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="8 14"
        />
        <path
          d={LANDSCAPE_SEG_PATHS.s2}
          fill="none"
          stroke={mapPalette.vessel.dashWhite}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="8 14"
        />
        <path
          d={LANDSCAPE_SEG_PATHS.s3}
          fill="none"
          stroke={mapPalette.vessel.dashWhite}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="8 14"
        />

        {/* ─── Fog of War (Mây che) ─── */}
        <g className="fog-2" style={fogStyle(islandsUnlocked.chapter2)}>
          <ellipse cx="880" cy="480" rx="230" ry="160" fill={mapPalette.fog.white} opacity="0.88" />
          <ellipse cx="820" cy="440" rx="140" ry="90" fill={mapPalette.fog.mist} />
        </g>
        <g className="fog-3" style={fogStyle(islandsUnlocked.chapter3)}>
          <ellipse cx="440" cy="200" rx="210" ry="140" fill={mapPalette.fog.white} opacity="0.88" />
          <ellipse cx="490" cy="180" rx="130" ry="80" fill={mapPalette.fog.mist} />
        </g>
        <g className="fog-g" style={fogStyle(islandsUnlocked.gate)}>
          <ellipse cx="765" cy="110" rx="80" ry="60" fill={mapPalette.fog.white} opacity="0.88" />
        </g>
        <g className="fog-t" style={fogStyle(islandsUnlocked.treasure)}>
          <ellipse cx="1045" cy="150" rx="100" ry="75" fill={mapPalette.fog.white} opacity="0.88" />
        </g>
      </Box>

      {/* ─── Portrait Artwork (viewBox 360x960) ─── */}
      <Box
        component="svg"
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
          </filter>
        </defs>

        {/* Sea ripples */}
        <g
          stroke={mapPalette.waveStroke}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.65"
        >
          <path d="M20 380q7-6 14 0t14 0" />
          <path d="M300 660q7-6 14 0t14 0" />
          <path d="M190 150q7-6 14 0t14 0" />
          <path d="M300 380q7-6 14 0t14 0" />
          <path d="M14 140q7-6 14 0t14 0" />
          <path d="M160 30q7-6 14 0t14 0" />
          <path d="M40 950q7-6 14 0t14 0" />
        </g>

        {/* Small compass top right */}
        <g transform="translate(330 44)">
          <circle
            r="18"
            fill={mapPalette.compass.bg}
            stroke={mapPalette.compass.border}
            strokeWidth="2"
          />
          <path d="M0 -14 L4 0 L0 14 L-4 0 Z" fill={mapPalette.compass.needleSouth} />
          <path d="M0 -14 L4 0 H-4 Z" fill={mapPalette.compass.needleNorth} />
          <circle r="2" fill={mapPalette.compass.center} />
          <text
            x="0"
            y="-22"
            textAnchor="middle"
            fill={mapPalette.compass.text}
            fontSize="10"
            fontWeight="bold"
            fontFamily="'Baloo 2', sans-serif"
          >
            B
          </text>
        </g>

        {/* ─── Isle 1: Vương quốc Máu (Portrait Bottom) ─── */}
        <g className="isle-1" filter={filterAttr(islandsUnlocked.chapter1)}>
          <path
            fill={mapPalette.island.shoal}
            d="M30 800C25 740 100 705 180 708C270 712 340 740 342 810C345 880 300 935 200 940C100 945 35 900 30 800Z"
          />
          <path
            fill={mapPalette.island.coastBlood}
            d="M30 800C25 740 100 705 180 708C270 712 340 740 342 810C345 880 300 935 200 940C100 945 35 900 30 800Z"
          />
          {/* Miniature Fortress */}
          <g transform="translate(70 775) scale(.62) translate(-217 -495)">
            <rect x="188" y="486" width="58" height="44" fill={mapPalette.island.heartDeepRed} />
            <rect x="178" y="466" width="18" height="64" fill={mapPalette.island.soilMid} />
            <rect x="238" y="466" width="18" height="64" fill={mapPalette.island.soilMid} />
            <path stroke={mapPalette.island.soilDark} strokeWidth="3" d="M217 486 v-26" />
          </g>

          {/* Spec U8: Red blood cells with pale center */}
          <g transform="translate(262 790) rotate(-15)">
            <ellipse rx="18" ry="11" fill={mapPalette.redCell.outerRim} />
            <ellipse rx="8" ry="4" fill={mapPalette.redCell.innerCenter} />
          </g>
          <g transform="translate(300 860) rotate(12)">
            <ellipse rx="16" ry="10" fill={mapPalette.redCell.outerRim} />
            <ellipse rx="7" ry="3.5" fill={mapPalette.redCell.innerCenter} />
          </g>
          <g transform="translate(262 912) rotate(-8)">
            <ellipse rx="15" ry="9" fill={mapPalette.redCell.outerRim} />
            <ellipse rx="7" ry="3.5" fill={mapPalette.redCell.innerCenter} />
          </g>
          <g transform="translate(56 870) rotate(20)">
            <ellipse rx="15" ry="9" fill={mapPalette.redCell.outerRim} />
            <ellipse rx="7" ry="3.5" fill={mapPalette.redCell.innerCenter} />
          </g>
        </g>

        {/* ─── Isle 2: Pháo đài Miễn dịch (Portrait Middle) ─── */}
        <g className="isle-2" filter={filterAttr(islandsUnlocked.chapter2)}>
          <path
            fill={mapPalette.island.shoal}
            d="M40 480C45 420 120 392 200 395C280 398 340 430 338 500C336 570 290 615 200 618C110 621 38 570 40 480Z"
          />
          <path
            fill={mapPalette.island.coastImmune}
            d="M40 480C45 420 120 392 200 395C280 398 340 430 338 500C336 570 290 615 200 618C110 621 38 570 40 480Z"
          />
          {/* Miniature Fortress */}
          <g transform="translate(278 468) scale(.6) translate(-990 -440)">
            <rect x="910" y="386" width="160" height="42" fill={mapPalette.island.grassDeep} />
            <path
              stroke={mapPalette.island.shoal}
              strokeWidth="3"
              d="M926 386v-16m0 0l-7-8m7 8l7-8"
            />
            <path
              stroke={mapPalette.island.shoal}
              strokeWidth="3"
              d="M1056 386v-16m0 0l-7-8m7 8l7-8"
            />
          </g>
          {/* Leukocytes */}
          <g transform="translate(84 560)">
            <circle r="16" fill={mapPalette.island.leukocyteWhite} />
            <path
              d="M-8 -1c0-7 7-7 8-2 1-6 9-4 8 2-1 6-8 6-8 3-1 5-8 4-8-3z"
              fill={mapPalette.island.leukocyteNucleus}
            />
          </g>
          <g transform="translate(290 572)">
            <circle r="14" fill={mapPalette.island.leukocyteWhite} />
            <path
              d="M-7 -1c0-6 6-6 7-2 1-5 8-3 7 2-1 5-7 5-7 2-1 4-7 3-7-2z"
              fill={mapPalette.island.leukocyteNucleus}
            />
          </g>
        </g>

        {/* ─── Isle 3: Mê cung Trái tim (Portrait Upper) ─── */}
        <g className="isle-3" filter={filterAttr(islandsUnlocked.chapter3)}>
          <path
            fill={mapPalette.island.shoal}
            d="M30 255C32 195 100 162 180 164C260 166 330 195 328 262C326 325 270 352 180 352C90 352 28 320 30 255Z"
          />
          <path
            fill={mapPalette.island.coastHeart}
            d="M30 255C32 195 100 162 180 164C260 166 330 195 328 262C326 325 270 352 180 352C90 352 28 320 30 255Z"
          />
          <path
            stroke={mapPalette.island.heartAortaRed}
            strokeWidth="7"
            fill="none"
            d="M282 246C298 226 306 206 300 186"
          />
          <path
            stroke={mapPalette.vessel.venousBlue}
            strokeWidth="7"
            fill="none"
            d="M236 296C220 316 214 330 220 344"
          />
          {/* Heart Emblem */}
          <g transform="translate(258 268) scale(.7) translate(-360 -195)">
            <g transform="translate(300 132) scale(5)">
              <path
                fill={mapPalette.island.heartMusclePink}
                stroke={mapPalette.island.heartDeepRed}
                strokeWidth="1"
                d="M12 20C5 15 3 11.5 3 8.5 3 6 5 4 7.5 4c2 0 3.5 1 4.5 2.8C13 5 14.5 4 16.5 4 19 4 21 6 21 8.5c0 3-2 6.5-9 11.5z"
              />
            </g>
            <path
              stroke={mapPalette.island.heartDeepRed}
              strokeWidth="4"
              fill="none"
              d="M334 168h22v16h-14v14h30"
            />
            <path
              stroke={mapPalette.island.heartDeepRed}
              strokeWidth="4"
              fill="none"
              d="M372 166v18h16"
            />
            <path
              stroke={mapPalette.island.heartDeepRed}
              strokeWidth="4"
              fill="none"
              d="M350 214h28v-12"
            />
            <path
              stroke={mapPalette.island.heartDeepRed}
              strokeWidth="4"
              fill="none"
              d="M392 188v16"
            />
          </g>
        </g>

        {/* ─── Isle G: Cửa ải cuối (Portrait Top Right) ─── */}
        <g className="isle-g" filter={filterAttr(islandsUnlocked.gate)}>
          <path
            fill={mapPalette.island.shoal}
            d="M205 115C205 91 225 79 250 79C276 79 294 93 293 115C292 137 272 149 249 148C224 147 205 135 205 115Z"
          />
          <path
            fill={mapPalette.island.coastGate}
            d="M205 115C205 91 225 79 250 79C276 79 294 93 293 115C292 137 272 149 249 148C224 147 205 135 205 115Z"
          />
        </g>

        {/* ─── Isle T: Kho báu Sự sống (Portrait Top Left) ─── */}
        <g className="isle-t" filter={filterAttr(islandsUnlocked.treasure)}>
          <path
            fill={mapPalette.island.shoal}
            d="M30 72C30 42 55 28 85 30C117 32 140 48 139 74C138 100 115 114 85 113C55 112 30 100 30 72Z"
          />
          <path
            fill={mapPalette.island.coastTreasure}
            d="M30 72C30 42 55 28 85 30C117 32 140 48 139 74C138 100 115 114 85 113C55 112 30 100 30 72Z"
          />
        </g>

        {/* ─── Blood Vessels (Portrait) ─── */}
        <path
          d={PORTRAIT_SEG_PATHS.s1}
          fill="none"
          stroke={mapPalette.vessel.casing}
          strokeWidth="21"
          strokeLinecap="round"
        />
        <path
          d={PORTRAIT_SEG_PATHS.s2}
          fill="none"
          stroke={mapPalette.vessel.casing}
          strokeWidth="21"
          strokeLinecap="round"
        />
        <path
          d={PORTRAIT_SEG_PATHS.s3}
          fill="none"
          stroke={mapPalette.vessel.casing}
          strokeWidth="21"
          strokeLinecap="round"
        />

        <path
          d={PORTRAIT_SEG_PATHS.s1}
          fill="none"
          stroke={mapPalette.vessel.casingLight}
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          d={PORTRAIT_SEG_PATHS.s2}
          fill="none"
          stroke={mapPalette.vessel.casingLight}
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          d={PORTRAIT_SEG_PATHS.s3}
          fill="none"
          stroke={mapPalette.vessel.casingLight}
          strokeWidth="13"
          strokeLinecap="round"
        />

        <path
          className="vessel-fill-s1"
          d={PORTRAIT_SEG_PATHS.s1}
          fill="none"
          stroke={mapPalette.vessel.fillRed}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${PORTRAIT_VESSEL_LENGTHS.s1} ${PORTRAIT_VESSEL_LENGTHS.s1}`}
          strokeDashoffset={p_s1_offset}
          style={{ transition: "stroke-dashoffset 1.35s linear 0.45s" }}
        />
        <path
          className="vessel-fill-s2"
          d={PORTRAIT_SEG_PATHS.s2}
          fill="none"
          stroke={mapPalette.vessel.fillRed}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${PORTRAIT_VESSEL_LENGTHS.s2} ${PORTRAIT_VESSEL_LENGTHS.s2}`}
          strokeDashoffset={p_s2_offset}
          style={{ transition: "stroke-dashoffset 2s linear 0.45s" }}
        />
        <path
          className="vessel-fill-s3"
          d={PORTRAIT_SEG_PATHS.s3}
          fill="none"
          stroke={mapPalette.vessel.fillRed}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${PORTRAIT_VESSEL_LENGTHS.s3} ${PORTRAIT_VESSEL_LENGTHS.s3}`}
          strokeDashoffset={p_s3_offset}
          style={{ transition: "stroke-dashoffset 0.82s linear 0.45s" }}
        />

        <path
          d={PORTRAIT_SEG_PATHS.s1}
          fill="none"
          stroke={mapPalette.vessel.dashWhite}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="7 12"
        />
        <path
          d={PORTRAIT_SEG_PATHS.s2}
          fill="none"
          stroke={mapPalette.vessel.dashWhite}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="7 12"
        />
        <path
          d={PORTRAIT_SEG_PATHS.s3}
          fill="none"
          stroke={mapPalette.vessel.dashWhite}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="7 12"
        />

        {/* ─── Fog of War (Portrait) ─── */}
        <g className="fog-2" style={fogStyle(islandsUnlocked.chapter2)}>
          <ellipse cx="190" cy="500" rx="170" ry="120" fill={mapPalette.fog.white} opacity="0.88" />
        </g>
        <g className="fog-3" style={fogStyle(islandsUnlocked.chapter3)}>
          <ellipse cx="180" cy="260" rx="170" ry="110" fill={mapPalette.fog.white} opacity="0.88" />
        </g>
        <g className="fog-g" style={fogStyle(islandsUnlocked.gate)}>
          <ellipse cx="250" cy="115" rx="65" ry="45" fill={mapPalette.fog.white} opacity="0.88" />
        </g>
        <g className="fog-t" style={fogStyle(islandsUnlocked.treasure)}>
          <ellipse cx="85" cy="72" rx="75" ry="50" fill={mapPalette.fog.white} opacity="0.88" />
        </g>
      </Box>
    </Box>
  );
}
