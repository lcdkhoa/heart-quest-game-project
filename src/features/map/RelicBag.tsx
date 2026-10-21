"use client";

import { Box, Typography } from "@mui/material";
import { BADGE_COLORS, BADGE_PATHS, type BadgeKind } from "@/features/certificate/badges";

export interface RelicBagProps {
  relicsCollected: [boolean, boolean, boolean];
}

const RELICS: { kind: BadgeKind; name: string; color: string }[] = [
  { kind: "drop", name: "Tinh thể Máu", color: BADGE_COLORS.drop },
  { kind: "shield", name: "Lá chắn Bảo vệ", color: BADGE_COLORS.shield },
  { kind: "heart", name: "Trái tim Năng lượng", color: BADGE_COLORS.heart },
];

export default function RelicBag({ relicsCollected }: RelicBagProps) {
  const count = relicsCollected.filter(Boolean).length;

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.5,
        px: 2,
        py: 1,
        borderRadius: 999,
        backgroundColor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: 1,
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column" }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: "text.secondary",
            lineHeight: 1.1,
            fontSize: "0.75rem",
          }}
        >
          Túi bảo vật
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 800,
            color: "primary.main",
            fontFamily: "'Baloo 2', sans-serif",
            fontSize: "0.95rem",
            lineHeight: 1.2,
          }}
        >
          {count} / 3 bảo vật
        </Typography>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {RELICS.map((relic, idx) => {
          const collected = relicsCollected[idx];
          const label = `${relic.name}: ${collected ? "đã có" : "chưa có"}`;

          return (
            <Box
              key={relic.kind}
              role="img"
              aria-label={label}
              sx={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                backgroundColor: collected ? "background.default" : "action.disabledBackground",
                border: "2px solid",
                borderColor: collected ? relic.color : "divider",
                transition: "all 0.3s ease",
                opacity: collected ? 1 : 0.45,
                boxShadow: collected ? `0 2px 8px -2px ${relic.color}66` : "none",
              }}
            >
              <svg
                viewBox="-30 -30 60 60"
                style={{
                  width: 20,
                  height: 20,
                  display: "block",
                  overflow: "visible",
                }}
                aria-hidden="true"
              >
                <path
                  d={BADGE_PATHS[relic.kind]}
                  fill={collected ? relic.color : "currentColor"}
                  opacity={collected ? 1 : 0.6}
                />
              </svg>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
