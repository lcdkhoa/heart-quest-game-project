"use client";

import { Box, Typography } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AudioToggles } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import { HeartIcon, MapIcon, StarIcon, UserIcon } from "@/components/icons";
import ModernChip from "@/components/ModernChip";
import { stageColumnSx } from "@/components/PageContainer";
import { totalScore } from "@/domain/scoring";
import RaceClock from "@/features/clock/RaceClock";
import { useProgress } from "@/storage/ProgressProvider";
import ProfileDialog from "./ProfileDialog";

/** Level routes have their own guarded "Trở về bản đồ" (leave dialog); the HUD shortcut would bypass it. */
const LEVEL_ROUTE = /^\/[^/]+\/nhiem-vu-\d+$/;

/**
 * `floating` is the glass HUD the welcome page renders inside its painted stage;
 * the layout's HUD renders nothing on "/" so the stage can run edge to edge.
 */
export default function Hud({ floating = false }: { floating?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const state = useProgress();
  const [profileOpen, setProfileOpen] = useState(false);

  const progress = state.status === "ready" ? state.progress : null;
  const player = progress?.player ?? null;
  const onLevelRoute = LEVEL_ROUTE.test(pathname ?? "");
  const showMap = player !== null && pathname !== "/" && pathname !== "/ban-do" && !onLevelRoute;

  if (pathname === "/" && !floating) return null;

  return (
    <Box
      component="header"
      className="no-print"
      sx={
        floating
          ? {
              borderRadius: "22px",
              backgroundColor: "var(--lh-hud-glass)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              boxShadow: "0 4px 0 rgba(0,0,0,0.08)",
            }
          : {
              // Sticky from md only (spec O1): phones keep the HUD in the flow because it wraps to 2-3 lines.
              // The header itself is a transparent strip; only the glass pill inside takes pointer events.
              position: { xs: "static", md: "sticky" },
              top: 0,
              zIndex: (t) => t.zIndex.appBar,
              pt: 1,
              pointerEvents: "none",
            }
      }
    >
      <Box
        sx={[
          {
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          },
          floating
            ? { px: { xs: 1.5, sm: 2.25 }, py: 1.25 }
            : {
                ...stageColumnSx,
                px: { xs: 1.5, md: 2.25 },
                py: 0.75,
                pointerEvents: "auto",
                borderRadius: "22px",
                backgroundColor: "var(--lh-hud-glass)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
                boxShadow: "0 4px 0 rgba(0,0,0,0.08)",
              },
        ]}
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
            <HeartIcon size={20} sx={{ color: "var(--lh-blood-red)", mr: 0.5 }} />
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
            icon={<StarIcon size={16} />}
            label={player?.name ?? "Nhà thám hiểm"}
            sx={{ maxWidth: "100%" }}
          />
          {floating ? (
            <ModernChip
              tone="neutral"
              label={
                <Box
                  component="span"
                  sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
                >
                  <StarIcon
                    size={16}
                    sx={{ color: "var(--lh-ribbon)", stroke: "var(--lh-ribbon-shadow)" }}
                  />
                  {`${progress ? totalScore(progress) : 0} / 300`}
                </Box>
              }
              sx={{
                backgroundColor: "var(--lh-parchment)",
                border: "2px solid var(--lh-parchment-edge)",
                color: "text.primary",
              }}
            />
          ) : (
            <ModernChip
              tone="neutral"
              icon={<StarIcon size={16} />}
              label={`${progress ? totalScore(progress) : 0} / 300`}
            />
          )}
          <RaceClock />
          <AudioToggles />
          {showMap ? (
            <ModernButton
              buttonVariant="secondary"
              startIcon={<MapIcon size={20} />}
              onClick={() => router.push("/ban-do")}
            >
              Bản đồ
            </ModernButton>
          ) : null}
          {player !== null ? (
            <ModernButton
              buttonVariant="secondary"
              startIcon={<UserIcon size={20} />}
              onClick={() => setProfileOpen(true)}
            >
              Hồ sơ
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
    <Box component="footer" className="no-print" sx={{ mt: "auto", pt: 2, pb: 3 }}>
      <Box
        sx={{
          ...stageColumnSx,
          px: 2,
          py: 1.5,
          textAlign: "center",
          fontSize: "0.75rem",
          letterSpacing: "0.05em",
          color: "text.secondary",
          overflowWrap: "anywhere",
          borderRadius: "22px",
          backgroundColor: "var(--lh-hud-glass)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          boxShadow: "0 4px 0 rgba(0,0,0,0.08)",
        }}
      >
        HỒNG HỒNG PHIÊU LƯU KÍ · HÀNH TRÌNH KHÁM PHÁ SỰ SỐNG · KHTN 8
      </Box>
    </Box>
  );
}
