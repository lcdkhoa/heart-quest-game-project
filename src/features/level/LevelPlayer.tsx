"use client";

import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { useAudio } from "@/audio/AudioProvider";
import { MapIcon } from "@/components/icons";
import ModernButton from "@/components/ModernButton";
import ModernPanel from "@/components/ModernPanel";
import PageContainer from "@/components/PageContainer";
import { getChapter } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import { PageHeading } from "@/features/shell/RouteGuard";
import type { LevelOutcome, LevelProps } from "@/games/engine/types";
import { useLeaveGuard } from "@/games/engine/useLeaveGuard";
import { getLevelComponent } from "@/games/registry";
import { useProgress, useProgressDispatch } from "@/storage/ProgressProvider";
import { glassSurfaceSx } from "@/styles/glass";
import { isStageLocked } from "@/domain/stageClock";
import { useStageTimer } from "@/features/clock/useStageTimer";

const ADVANCE_DELAY_MS = 450;

interface LevelPlayerProps {
  slug: ChapterSlug;
  level: number;
  /** Test seam: lets tests supply a stub level instead of the registry. */
  resolveLevel?: (slug: ChapterSlug, level: number) => ComponentType<LevelProps> | null;
}

export default function LevelPlayer({
  slug,
  level,
  resolveLevel = getLevelComponent,
}: LevelPlayerProps) {
  const router = useRouter();
  const dispatch = useProgressDispatch();
  const state = useProgress();
  const { play } = useAudio();
  const chapter = getChapter(slug);
  const [attempt, setAttempt] = useState(0);
  const [completed, setCompleted] = useState(false);
  const completedRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isLocked =
    state.status === "ready"
      ? isStageLocked(state.progress, { kind: "level", chapter: slug, level })
      : false;
  const running = !completed && !isLocked;
  const { getSliceFrom } = useStageTimer({ kind: "level", chapter: slug, level }, running);

  // Resolved once per mount (the page keys this component by chapter and level).
  const [Level] = useState(() => resolveLevel(slug, level));
  const { confirmNavigate, dialog } = useLeaveGuard(Level !== null && !completed);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  const total = chapter?.levels.length ?? 0;
  const handleComplete = useCallback(
    (outcome: LevelOutcome) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setCompleted(true);
      const fromMs = getSliceFrom();
      void dispatch({ type: "recordLevel", chapter: slug, level, outcome, fromMs });
      play("success");
      const next = level < total ? `/${slug}/nhiem-vu-${level + 1}` : `/${slug}/phan-thuong`;
      timer.current = setTimeout(() => router.push(next), ADVANCE_DELAY_MS);
    },
    [dispatch, getSliceFrom, level, play, router, slug, total],
  );

  if (!chapter) return null;

  return (
    <PageContainer tier="focus">
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: 1.5,
          flexWrap: "wrap",
          mb: 2,
          // The ghost button would otherwise sit straight on the page/scene: glass row (spec O11).
          ...glassSurfaceSx,
          px: 1.5,
          py: 1,
        }}
      >
        <ModernButton
          buttonVariant="ghost"
          disabled={completed}
          startIcon={<MapIcon size={20} />}
          onClick={() => confirmNavigate("/ban-do")}
          sx={{ minHeight: 44 }}
        >
          Trở về bản đồ
        </ModernButton>
        {Level && (
          <ModernButton
            buttonVariant="secondary"
            disabled={completed}
            onClick={() => setAttempt((a) => a + 1)}
            sx={{ minHeight: 44 }}
          >
            Chơi lại nhiệm vụ
          </ModernButton>
        )}
      </Box>
      {Level ? (
        <Level key={`${slug}-${level}-${attempt}`} onComplete={handleComplete} />
      ) : (
        <ModernPanel>
          <PageHeading sx={{ fontSize: { xs: "1.75rem", sm: "2.25rem" } }}>
            {chapter.levels[level - 1]?.title}
          </PageHeading>
          <Typography sx={{ mt: 1 }}>Nhiệm vụ đang được xây dựng</Typography>
        </ModernPanel>
      )}
      {dialog}
    </PageContainer>
  );
}
