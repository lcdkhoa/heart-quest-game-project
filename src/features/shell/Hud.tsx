"use client";

import { Box, Typography } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AudioToggles } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import ModernChip from "@/components/ModernChip";
import { totalScore } from "@/domain/scoring";
import RaceClock from "@/features/clock/RaceClock";
import { useProgress } from "@/storage/ProgressProvider";
import ProfileDialog from "./ProfileDialog";

/** Level routes have their own guarded "Trở về bản đồ" (leave dialog); the HUD shortcut would bypass it. */
const LEVEL_ROUTE = /^\/[^/]+\/nhiem-vu-\d+$/;

export default function Hud() {
  const router = useRouter();
  const pathname = usePathname();
  const state = useProgress();
  const [profileOpen, setProfileOpen] = useState(false);

  const progress = state.status === "ready" ? state.progress : null;
  const player = progress?.player ?? null;
  const onLevelRoute = LEVEL_ROUTE.test(pathname ?? "");
  const showMap = player !== null && pathname !== "/" && pathname !== "/ban-do" && !onLevelRoute;

  return (
    <Box
      component="header"
      className="no-print"
      sx={{
        position: { xs: "static", md: "sticky" },
        top: 0,
        zIndex: (t) => t.zIndex.appBar,
        backgroundColor: "background.paper",
        borderBottom: "1px solid",
        borderColor: "divider",
        borderTop: "3px solid var(--lh-blood-red)",
      }}
    >
      <Box
        sx={{
          maxWidth: 1280,
          mx: "auto",
          px: { xs: 2, md: 3 },
          py: 1,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="p"
            sx={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "1.25rem",
              lineHeight: 1.1,
              color: "primary.main",
            }}
          >
            <Box component="span" aria-hidden sx={{ color: "var(--lh-blood-red)", mr: 0.5 }}>
              ♥
            </Box>
            HEART QUEST
          </Typography>
          <Typography
            component="p"
            sx={{
              fontSize: "0.6875rem",
              letterSpacing: "0.06em",
              color: "text.secondary",
              overflowWrap: "anywhere",
            }}
          >
            GIẢI CỨU CƠ THỂ · MẬT MÃ SỰ SỐNG
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1,
            minWidth: 0,
            maxWidth: "100%",
            "& .MuiButton-root": { minHeight: 44 },
          }}
        >
          <ModernChip
            tone="brand"
            label={`🌟 ${player?.name ?? "Nhà thám hiểm"}`}
            sx={{ maxWidth: "100%" }}
          />
          <ModernChip tone="neutral" label={`⭐ ${progress ? totalScore(progress) : 0} / 300`} />
          <RaceClock />
          <AudioToggles />
          {showMap ? (
            <ModernButton buttonVariant="secondary" onClick={() => router.push("/ban-do")}>
              🗺️ Bản đồ
            </ModernButton>
          ) : null}
          {player !== null ? (
            <ModernButton buttonVariant="secondary" onClick={() => setProfileOpen(true)}>
              👤 Hồ sơ
            </ModernButton>
          ) : null}
        </Box>
      </Box>
      {profileOpen ? <ProfileDialog open onClose={() => setProfileOpen(false)} /> : null}
    </Box>
  );
}

export function AppFooter() {
  return (
    <Box
      component="footer"
      className="no-print"
      sx={{
        mt: "auto",
        py: 3,
        px: 2,
        textAlign: "center",
        fontSize: "0.75rem",
        letterSpacing: "0.05em",
        color: "text.secondary",
        borderTop: "1px solid",
        borderColor: "divider",
        overflowWrap: "anywhere",
      }}
    >
      HỒNG HỒNG PHIÊU LƯU KÍ · HÀNH TRÌNH KHÁM PHÁ SỰ SỐNG · KHTN 8
    </Box>
  );
}
