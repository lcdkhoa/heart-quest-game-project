"use client";

import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAudio, useMusicScene } from "@/audio/AudioProvider";
import { MapIcon, StarIcon } from "@/components/icons";
import ModernButton from "@/components/ModernButton";
import ModernPanel from "@/components/ModernPanel";
import PageContainer from "@/components/PageContainer";
import { getChapter } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import { chapterScore } from "@/domain/scoring";
import RelicBadgeIcon from "@/features/certificate/RelicBadgeIcon";
import { useProgress } from "@/storage/ProgressProvider";
import { rewardExtras } from "./chapterExtras";
import { tokens } from "@/styles/color";
import Confetti from "./Confetti";
import { PageHeading } from "./RouteGuard";

export default function ChapterReward({ slug }: { slug: ChapterSlug }) {
  const router = useRouter();
  const state = useProgress();
  const { play } = useAudio();
  useMusicScene();
  useEffect(() => {
    play("fanfare");
  }, [play]);

  const chapter = getChapter(slug);
  if (state.status !== "ready" || chapter === undefined) return null;
  const Extra = rewardExtras[slug];

  return (
    <PageContainer tier="focus">
      <Confetti count={32} />
      {/* The 1000 focus column stays; the card keeps its 720 reading measure (spec O2). */}
      <Box sx={{ maxWidth: tokens.layout.reading, mx: "auto" }}>
        <ModernPanel
          bodyPadding={false}
          sx={{ borderTop: "4px solid var(--lh-relic-gold)", textAlign: "center" }}
        >
          <Box sx={{ p: { xs: 2.5, sm: 4 }, display: "grid", justifyItems: "center", gap: 1.5 }}>
            <Typography
              variant="overline"
              sx={{ color: "var(--lh-blood-red)", fontWeight: 700, letterSpacing: "0.08em" }}
            >
              CHIẾN THẮNG · BẢO VẬT ĐƯỢC KHÔI PHỤC
            </Typography>
            <Box
              aria-hidden
              sx={{
                width: 112,
                height: 112,
                display: "grid",
                placeItems: "center",
                borderRadius: "50%",
                border: "3px solid var(--lh-relic-gold)",
                backgroundColor: "background.default",
              }}
            >
              <RelicBadgeIcon kind={chapter.relicKind} size={64} />
            </Box>
            <PageHeading sx={{ fontSize: { xs: "2rem", sm: "2.5rem" } }}>
              {chapter.relicName}
            </PageHeading>
            <Typography
              sx={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "1.5rem",
                color: "primary.main",
              }}
            >
              <StarIcon size={24} sx={{ mr: 0.75, verticalAlign: "-0.2em" }} />
              {chapterScore(state.progress, slug)} / 100 điểm
            </Typography>
            <Typography
              sx={{
                p: 2,
                maxWidth: 520,
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                backgroundColor: "background.default",
                color: "text.secondary",
              }}
            >
              Hồng Hồng: “{chapter.rewardText}”
            </Typography>
            <ModernButton
              startIcon={<MapIcon size={20} />}
              onClick={() => router.push("/ban-do")}
              sx={{ minHeight: 48, px: 3, width: { xs: "100%", sm: "auto" } }}
            >
              TRỞ VỀ BẢN ĐỒ
            </ModernButton>
          </Box>
        </ModernPanel>
        {Extra ? <Extra /> : null}
      </Box>
    </PageContainer>
  );
}
