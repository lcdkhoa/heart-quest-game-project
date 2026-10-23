"use client";

import { Box, Tooltip, Typography } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AudioToggles } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import { HeartIcon, MapIcon, StarIcon, UserIcon } from "@/components/icons";
import ModernChip from "@/components/ModernChip";
import { stageColumnSx } from "@/components/PageContainer";
import { totalScore } from "@/domain/scoring";
import RaceClock from "@/features/clock/RaceClock";
import { LEVEL_ROUTE } from "@/features/stage/stageRoutes";
import { glassSurfaceSx } from "@/styles/glass";
import { useProgress } from "@/storage/ProgressProvider";
import ProfileDialog from "./ProfileDialog";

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

  // Below md the sound switches live in the profile dialog (spec O20), but only when a profile exists to open it.
  const audioInDialog = player !== null;

  if (pathname === "/" && !floating) return null;

  return (
    <Box
      component="header"
      className="no-print"
      sx={
        floating
          ? glassSurfaceSx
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
                ...glassSurfaceSx,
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
              display: { xs: "none", md: "block" },
              fontSize: "0.6875rem",
              letterSpacing: "0.06em",
              color: "text.secondary",
              overflowWrap: "anywhere",
            }}
          >
            GIẢI CỨU CƠ THỂ · MẬT MÃ SỰ SỐNG
          </Typography>
        </Box>

        {/* Below md the cluster dissolves into the pill: row 1 = brand + icon buttons, row 2 = chips (spec O20). */}
        <Box
          sx={{
            display: { xs: "contents", md: "flex" },
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1,
            minWidth: 0,
            maxWidth: "100%",
            "& .MuiButton-root": { minHeight: 44 },
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              minWidth: 0,
              order: { xs: 2, md: 0 },
              flexBasis: { xs: "100%", md: "auto" },
              flexWrap: { xs: "nowrap", md: "wrap" },
            }}
          >
            <Tooltip title={player?.name ?? "Nhà thám hiểm"} enterTouchDelay={0} arrow>
              <ModernChip
                tone="brand"
                icon={<StarIcon size={16} />}
                label={player?.name ?? "Nhà thám hiểm"}
                sx={{ minWidth: 0, maxWidth: "100%", flex: "0 1 auto" }}
              />
            </Tooltip>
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
                  flex: "none",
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
                // The neutral tint darkens the glass over dark art: secondary text drops under 4.5:1 there.
                sx={{ flex: "none", color: "text.primary" }}
              />
            )}
            <Box sx={{ flex: "none", display: "inline-flex" }}>
              <RaceClock />
            </Box>
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              order: { xs: 1, md: 0 },
              ml: { xs: "auto", md: 0 },
              // Icon-only below md: the text hides, the icon keeps a 44x44 target.
              "& .MuiButton-root": { minWidth: 44 },
              "& .hq-hud-btn-label": { display: { xs: "none", md: "inline" } },
              "& .MuiButton-startIcon": { m: { xs: 0, md: "0 8px 0 -4px" } },
              "& .MuiButton-root.hq-hud-btn": { px: { xs: 0, md: 2 } },
            }}
          >
            {/* Row 1 below md (beside the brand) when there is no profile dialog to move it into. */}
            <Box
              sx={{ display: audioInDialog ? { xs: "none", md: "inline-flex" } : "inline-flex" }}
            >
              <AudioToggles />
            </Box>
            {showMap ? (
              <ModernButton
                className="hq-hud-btn"
                buttonVariant="secondary"
                aria-label="Bản đồ"
                startIcon={<MapIcon size={20} />}
                onClick={() => router.push("/ban-do")}
              >
                <span className="hq-hud-btn-label">Bản đồ</span>
              </ModernButton>
            ) : null}
            {player !== null ? (
              <ModernButton
                className="hq-hud-btn"
                buttonVariant="secondary"
                aria-label="Hồ sơ"
                startIcon={<UserIcon size={20} />}
                onClick={() => setProfileOpen(true)}
              >
                <span className="hq-hud-btn-label">Hồ sơ</span>
              </ModernButton>
            ) : null}
          </Box>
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
          ...glassSurfaceSx,
        }}
      >
        HỒNG HỒNG PHIÊU LƯU KÍ · HÀNH TRÌNH KHÁM PHÁ SỰ SỐNG · KHTN 8
      </Box>
    </Box>
  );
}
