"use client";

import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ModernButton from "@/components/ModernButton";
import ModernPanel from "@/components/ModernPanel";
import PageContainer from "@/components/PageContainer";
import { getChapter } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import { PageHeading } from "@/features/shell/RouteGuard";
import { useProgress, useProgressDispatch } from "@/storage/ProgressProvider";
import type { PlayerAdapterFactory } from "./PlayerAdapter";
import StoryVideo from "./StoryVideo";

export default function ChapterVideo({
  slug,
  adapterFactory,
}: {
  slug: ChapterSlug;
  adapterFactory?: PlayerAdapterFactory;
}) {
  const router = useRouter();
  const state = useProgress();
  const dispatch = useProgressDispatch();
  const chapter = getChapter(slug);
  // Decided once, when the store first becomes ready, so finishing the first watch does not swap the controls.
  const [mode, setMode] = useState<"first" | "review" | null>(null);
  if (mode === null && state.status === "ready") {
    const ch = state.progress.chapters[slug];
    setMode(ch.videoWatchedAt || ch.clearedAt ? "review" : "first");
  }
  if (state.status !== "ready" || chapter === undefined || mode === null) return null;
  const watched = Boolean(state.progress.chapters[slug].videoWatchedAt);

  return (
    <PageContainer tier="content">
      <ModernPanel>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 2,
            mb: 2,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="overline"
              sx={{ color: "var(--lh-blood-red)", fontWeight: 700, letterSpacing: "0.08em" }}
            >
              {chapter.theme}
            </Typography>
            <PageHeading sx={{ fontSize: { xs: "2rem", sm: "2.5rem" } }}>
              {chapter.name}
            </PageHeading>
          </Box>
          <Typography sx={{ flexShrink: 0, fontWeight: 700 }}>{chapter.durationLabel}</Typography>
        </Box>

        <StoryVideo
          key={chapter.slug}
          chapter={chapter}
          mode={mode}
          adapterFactory={adapterFactory}
          onEnded={() => {
            if (mode === "first") void dispatch({ type: "markVideoWatched", chapter: slug });
          }}
        />

        {(mode === "review" || watched) && (
          <ModernButton
            onClick={() => router.push(`/${slug}/nhiem-vu`)}
            sx={{ mt: 3, minHeight: 48, px: 3, width: { xs: "100%", sm: "auto" } }}
          >
            ⚡ BƯỚC VÀO NHIỆM VỤ
          </ModernButton>
        )}
      </ModernPanel>
    </PageContainer>
  );
}
