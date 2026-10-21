"use client";

import { Box, Typography } from "@mui/material";
import { BADGE_PATHS, type BadgeKind } from "@/features/certificate/badges";
import { tokens } from "@/styles/color";

export interface RelicBagProps {
  relicsCollected: [boolean, boolean, boolean];
}

const RELICS: { kind: BadgeKind; name: string }[] = [
  { kind: "drop", name: "Tinh thể Máu" },
  { kind: "shield", name: "Lá chắn Bảo vệ" },
  { kind: "heart", name: "Trái tim Năng lượng" },
];

export default function RelicBag({ relicsCollected }: RelicBagProps) {
  const count = relicsCollected.filter(Boolean).length;

  return (
    <Box
      className="bag"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: { xs: "12px", sm: "14px" },
        padding: { xs: "8px 14px 8px 8px", sm: "8px 16px 8px 10px" },
        backgroundColor: tokens.neutral[0],
        border: "1px solid",
        borderColor: tokens.neutral[200],
        borderRadius: "999px",
        boxShadow: `0 3px 0 ${tokens.neutral[200]}`,
      }}
    >
      {/* Relic Slots (stands before bag-text per PT .bag: .slots then .bag-text) */}
      <Box
        className="slots"
        sx={{
          display: "flex",
          gap: { xs: "6px", sm: "8px" },
        }}
      >
        {RELICS.map((relic, idx) => {
          const collected = relicsCollected[idx];
          const label = `${relic.name}: ${collected ? "đã có" : "chưa có"}`;

          return (
            <Box
              key={relic.kind}
              role="img"
              aria-label={label}
              data-have={collected ? "true" : "false"}
              className={`slot${collected ? " have" : ""}`}
              sx={{
                width: { xs: 40, sm: 42 },
                height: { xs: 40, sm: 42 },
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                backgroundColor: collected ? tokens.premium[300] : tokens.neutral[100],
                color: collected ? tokens.premium[800] : tokens.neutral[400],
                border: collected
                  ? `2px solid ${tokens.premium[500]}`
                  : `2px dashed ${tokens.neutral[300]}`,
                transition: "background-color 0.4s, color 0.4s, border-color 0.4s",
              }}
            >
              <svg
                viewBox="-30 -30 60 60"
                style={{
                  width: 22,
                  height: 22,
                  display: "block",
                  overflow: "visible",
                }}
                aria-hidden="true"
              >
                <path d={BADGE_PATHS[relic.kind]} fill="currentColor" />
              </svg>
            </Box>
          );
        })}
      </Box>

      {/* Bag Text (stands after slots) */}
      <Box className="bag-text" sx={{ display: "flex", flexDirection: "column" }}>
        <Typography
          component="b"
          sx={{
            display: "block",
            fontFamily: "'Baloo 2', sans-serif",
            fontWeight: 700,
            fontSize: { xs: "17px", sm: "18px" },
            lineHeight: 1.1,
            color: tokens.neutral[900],
          }}
        >
          Túi bảo vật
        </Typography>
        <Typography
          component="span"
          sx={{
            display: "block",
            fontSize: "13px",
            lineHeight: 1.2,
            color: tokens.neutral[600],
            mt: "2px",
          }}
        >
          {count} / 3 bảo vật
        </Typography>
      </Box>
    </Box>
  );
}
