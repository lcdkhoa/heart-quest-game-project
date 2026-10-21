"use client";

import { Box, Typography } from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import CheckIcon from "@/components/icons/CheckIcon";
import LockIcon from "@/components/icons/LockIcon";
import ModernButton from "@/components/ModernButton";
import PageContainer from "@/components/PageContainer";
import { getChapter } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import { firstUnpassedLevel } from "@/domain/progression";
import { chapterScore } from "@/domain/scoring";
import { useProgress } from "@/storage/ProgressProvider";

const pulseAnimation = {
  boxShadow: "0 0 0 0 rgba(var(--lh-blood-rgb), 0.5)",
  animation: "pulse 1.8s infinite",
  "@keyframes pulse": {
    "70%": {
      boxShadow: "0 0 0 14px rgba(var(--lh-blood-rgb), 0)",
    },
    "100%": {
      boxShadow: "0 0 0 0 rgba(var(--lh-blood-rgb), 0)",
    },
  },
  "@media (prefers-reduced-motion: reduce)": {
    animation: "none !important",
    boxShadow: "none !important",
  },
};

export default function ChapterBrief({ slug }: { slug: ChapterSlug }) {
  const router = useRouter();
  const state = useProgress();
  const chapter = getChapter(slug);

  if (state.status !== "ready" || chapter === undefined) return null;

  const chProgress = state.progress.chapters[slug];
  const isCleared = chProgress.clearedAt !== null;
  const nextLevel = firstUnpassedLevel(state.progress, slug);
  const doneCount = chapter.levels.filter((l) => chProgress.levels[l.index] !== undefined).length;

  const targetLevel = nextLevel ?? 1;

  let ctaLabel: string;
  if (doneCount === 0) {
    ctaLabel = "VƯỢT THỬ THÁCH 1";
  } else if (isCleared) {
    ctaLabel = "CHƠI LẠI THỬ THÁCH 1";
  } else {
    ctaLabel = `TIẾP TỤC: THỬ THÁCH ${targetLevel}`;
  }

  const colCount = chapter.levels.length + 1;
  const dashPercent = 100 / (2 * colCount);

  return (
    <PageContainer tier="content">
      <Box
        sx={{
          maxWidth: 1000,
          mx: "auto",
          display: "grid",
          gap: 2,
        }}
      >
        {/* Banner */}
        <Box
          sx={{
            position: "relative",
            borderRadius: "20px",
            overflow: "hidden",
            minHeight: 200,
            display: "grid",
            alignItems: "end",
            border: "2px solid var(--lh-relic-gold)",
            "&::after": {
              content: '""',
              position: "absolute",
              inset: 0,
              background: {
                xs: "var(--lh-scrim-banner-mobile)",
                sm: "var(--lh-scrim-banner)",
              },
              pointerEvents: "none",
            },
          }}
        >
          <Image
            src={chapter.image}
            alt={chapter.name}
            fill
            sizes="(max-width: 900px) 100vw, 1000px"
            style={{ objectFit: "cover" }}
            priority
          />
          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              p: "22px",
              color: "var(--lh-on-media)",
              display: "grid",
              gap: "4px",
              maxWidth: 560,
            }}
          >
            <Typography
              sx={{
                color: "var(--lh-on-media-eyebrow)",
                fontWeight: 700,
                fontSize: "0.72rem",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {chapter.theme}
            </Typography>
            <Typography
              component="h3"
              sx={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(1.8rem, 5vw, 2.8rem)",
                fontWeight: 800,
                lineHeight: 1.15,
                m: 0,
                color: "var(--lh-on-media)",
              }}
            >
              {chapter.name}
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1,
                mt: 0.75,
              }}
            >
              <Box
                component="span"
                sx={{
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  backgroundColor: "var(--lh-on-media-chip-bg)",
                  border: "1px solid var(--lh-on-media-chip-border)",
                  px: 1.25,
                  py: 0.35,
                  borderRadius: "999px",
                  color: "var(--lh-on-media)",
                }}
              >
                {chapter.levels.length} nhiệm vụ
              </Box>
              <Box
                component="span"
                sx={{
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  backgroundColor: "var(--lh-on-media-chip-bg)",
                  border: "1px solid var(--lh-on-media-chip-border)",
                  px: 1.25,
                  py: 0.35,
                  borderRadius: "999px",
                  color: "var(--lh-on-media)",
                }}
              >
                Điểm chương tối đa: 100
              </Box>
              <Box
                component="span"
                sx={{
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  backgroundColor: "var(--lh-on-media-chip-bg)",
                  border: "1px solid var(--lh-on-media-chip-border)",
                  px: 1.25,
                  py: 0.35,
                  borderRadius: "999px",
                  color: "var(--lh-on-media)",
                }}
              >
                Bảo vật: {chapter.relicSymbol} {chapter.mapRelicName}
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Hong Hong guide & bubble */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "auto minmax(0, 1fr)",
            gap: 1.75,
            alignItems: "start",
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              backgroundColor: "var(--lh-blood-soft)",
              border: "2px solid var(--lh-blood-red)",
              display: "grid",
              placeItems: "center",
              overflow: "hidden",
              position: "relative",
              flexShrink: 0,
            }}
          >
            <Image
              src="/images/hong-hong.webp"
              alt="Hồng Hồng"
              width={64}
              height={64}
              style={{ width: "120%", height: "120%", objectFit: "contain" }}
            />
          </Box>

          <Box
            sx={{
              position: "relative",
              backgroundColor: "var(--lh-surface-card)",
              border: "1px solid var(--lh-border-subtle)",
              borderRadius: "16px",
              p: "12px 16px",
              minWidth: 0,
              "&::before": {
                content: '""',
                position: "absolute",
                left: -8,
                top: 22,
                width: 14,
                height: 14,
                backgroundColor: "var(--lh-surface-card)",
                borderLeft: "1px solid var(--lh-border-subtle)",
                borderBottom: "1px solid var(--lh-border-subtle)",
                transform: "rotate(45deg)",
              },
            }}
          >
            <Typography
              component="b"
              sx={{
                display: "block",
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                color: "var(--lh-blood-red)",
                fontSize: "1rem",
              }}
            >
              Hồng Hồng
            </Typography>
            <Typography
              sx={{
                m: 0,
                mt: 0.25,
                color: "var(--lh-text-primary)",
                fontSize: "0.95rem",
                lineHeight: 1.5,
              }}
            >
              {chapter.intro}
            </Typography>
          </Box>
        </Box>

        {/* Quest trail */}
        <Box
          sx={{
            backgroundColor: "var(--lh-surface-card)",
            border: "1px solid var(--lh-border-subtle)",
            borderRadius: "20px",
            p: { xs: 2, sm: "22px 18px" },
            display: "grid",
            gap: "18px",
          }}
        >
          <Box>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "baseline" },
                flexDirection: { xs: "column", sm: "row" },
                gap: 0.5,
              }}
            >
              <Typography
                component="h4"
                sx={{
                  m: 0,
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: "1.15rem",
                  color: "var(--lh-text-primary)",
                }}
              >
                Bản đồ nhiệm vụ
              </Typography>
              <Typography
                component="small"
                sx={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 600,
                  fontSize: "0.82rem",
                  color: "var(--lh-text-secondary)",
                }}
              >
                {doneCount} / {chapter.levels.length} nhiệm vụ hoàn thành
              </Typography>
            </Box>

            {isCleared && (
              <Typography
                sx={{
                  mt: 0.5,
                  fontWeight: 700,
                  color: "var(--lh-quest-done)",
                  fontSize: "0.95rem",
                }}
              >
                Điểm chương: {chapterScore(state.progress, slug)} / 100
              </Typography>
            )}
          </Box>

          <Box
            component="ol"
            sx={{
              listStyle: "none",
              m: 0,
              p: 0,
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                sm: `repeat(${colCount}, minmax(0, 1fr))`,
              },
              gap: { xs: 1.75, sm: 0 },
              position: "relative",
              "&::before": {
                content: '""',
                position: "absolute",
                top: { xs: 34, sm: 34 },
                bottom: { xs: 34, sm: "auto" },
                left: { xs: 32, sm: `${dashPercent}%` },
                right: { xs: "auto", sm: `${dashPercent}%` },
                borderTop: { xs: 0, sm: "4px dashed var(--lh-border-subtle)" },
                borderLeft: { xs: "4px dashed var(--lh-border-subtle)", sm: 0 },
                zIndex: 0,
              },
            }}
          >
            {chapter.levels.map((level) => {
              const res = chProgress.levels[level.index];
              const isDone = res !== undefined;
              const isCur = !isDone && level.index === nextLevel;

              let ariaLabel: string;
              let orbContent: React.ReactNode;
              let orbSx: Record<string, unknown>;
              let pillSx: Record<string, unknown>;
              let statusText: string;

              if (isDone) {
                ariaLabel = `Nhiệm vụ ${level.index}: ${level.title}, đã hoàn thành, ${res.raw} trên ${level.max} điểm`;
                orbContent = <CheckIcon size={26} aria-hidden />;
                orbSx = {
                  backgroundColor: "var(--lh-quest-done)",
                  borderColor: "var(--lh-quest-done-ring)",
                  color: "var(--lh-on-media)",
                };
                pillSx = {
                  backgroundColor: "var(--lh-quest-done-soft)",
                  color: "var(--lh-quest-done)",
                };
                statusText = `✓ ${res.raw}/${level.max} điểm`;
              } else if (isCur) {
                ariaLabel = `Nhiệm vụ ${level.index}: ${level.title}, đang chờ bạn`;
                orbContent = level.index;
                orbSx = {
                  backgroundColor: "var(--lh-blood-red)",
                  borderColor: "var(--lh-blood-ring)",
                  color: "var(--lh-on-media)",
                  ...pulseAnimation,
                };
                pillSx = {
                  backgroundColor: "var(--lh-blood-soft)",
                  color: "var(--lh-blood-red)",
                };
                statusText = "Sẵn sàng";
              } else {
                ariaLabel = `Nhiệm vụ ${level.index}: ${level.title}, chưa mở khóa`;
                orbContent = <LockIcon size={26} aria-hidden />;
                orbSx = {
                  backgroundColor: "var(--lh-surface-raised)",
                  borderColor: "var(--lh-border-subtle)",
                  color: "var(--lh-text-secondary)",
                };
                pillSx = {
                  backgroundColor: "var(--lh-surface-raised)",
                  color: "var(--lh-text-secondary)",
                };
                statusText = "Chưa mở";
              }

              return (
                <Box
                  component="li"
                  key={level.index}
                  aria-label={ariaLabel}
                  sx={{
                    position: "relative",
                    zIndex: 1,
                    display: "grid",
                    justifyItems: { xs: "start", sm: "center" },
                    gridTemplateColumns: { xs: "auto minmax(0, 1fr)", sm: "1fr" },
                    columnGap: { xs: 1.75, sm: 0 },
                    rowGap: { xs: 0.25, sm: 1 },
                    textAlign: { xs: "left", sm: "center" },
                    px: 0.5,
                  }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      gridRow: { xs: "span 2", sm: "auto" },
                      position: "relative",
                      width: 68,
                      height: 68,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      fontFamily: "var(--font-display)",
                      fontWeight: 800,
                      fontSize: "1.6rem",
                      border: "3px solid",
                      ...orbSx,
                    }}
                  >
                    {orbContent}
                  </Box>

                  <Typography
                    component="span"
                    aria-hidden="true"
                    sx={{
                      alignSelf: { xs: "end", sm: "auto" },
                      fontWeight: 700,
                      fontSize: "0.92rem",
                      lineHeight: 1.3,
                      overflowWrap: "anywhere",
                      color: "var(--lh-text-primary)",
                    }}
                  >
                    {level.index}. {level.title}
                  </Typography>

                  <Box
                    component="span"
                    aria-hidden="true"
                    sx={{
                      alignSelf: { xs: "start", sm: "auto" },
                      justifySelf: { xs: "start", sm: "center" },
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      px: 1,
                      py: 0.25,
                      borderRadius: "999px",
                      display: "inline-block",
                      ...pillSx,
                    }}
                  >
                    {statusText}
                  </Box>
                </Box>
              );
            })}

            {/* Relic node */}
            <Box
              component="li"
              aria-label={`Bảo vật: ${chapter.mapRelicName}, ${isCleared ? "đã nhận" : "chưa nhận"}`}
              sx={{
                position: "relative",
                zIndex: 1,
                display: "grid",
                justifyItems: { xs: "start", sm: "center" },
                gridTemplateColumns: { xs: "auto minmax(0, 1fr)", sm: "1fr" },
                columnGap: { xs: 1.75, sm: 0 },
                rowGap: { xs: 0.25, sm: 1 },
                textAlign: { xs: "left", sm: "center" },
                px: 0.5,
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  gridRow: { xs: "span 2", sm: "auto" },
                  position: "relative",
                  width: 68,
                  height: 68,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "1.8rem",
                  border: "3px solid var(--lh-relic-gold)",
                  backgroundColor: "var(--lh-relic-gold-soft)",
                }}
              >
                <Box
                  component="span"
                  sx={isCleared ? undefined : { filter: "grayscale(1) opacity(0.5)" }}
                >
                  {chapter.relicSymbol}
                </Box>
              </Box>

              <Typography
                component="span"
                aria-hidden="true"
                sx={{
                  alignSelf: { xs: "end", sm: "auto" },
                  fontWeight: 700,
                  fontSize: "0.92rem",
                  lineHeight: 1.3,
                  overflowWrap: "anywhere",
                  color: "var(--lh-text-primary)",
                }}
              >
                {chapter.mapRelicName}
              </Typography>

              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  alignSelf: { xs: "start", sm: "auto" },
                  justifySelf: { xs: "start", sm: "center" },
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  px: 1,
                  py: 0.25,
                  borderRadius: "999px",
                  display: "inline-block",
                  backgroundColor: "var(--lh-relic-gold-soft)",
                  color: "var(--lh-relic-gold-text)",
                }}
              >
                {isCleared ? "Đã nhận" : "Bảo vật"}
              </Box>
            </Box>
          </Box>

          {/* Launch section */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              pt: 2,
              borderTop: "1px solid var(--lh-border-subtle)",
            }}
          >
            <Typography
              sx={{
                m: 0,
                color: "var(--lh-text-secondary)",
                fontSize: "0.9rem",
                maxWidth: "46ch",
              }}
            >
              Mỗi nhiệm vụ hoàn thành đưa bạn gần hơn tới bảo vật.{" "}
              <Box component="b" sx={{ color: "var(--lh-text-primary)" }}>
                Đồng hồ thi đua chạy khi bạn vào nhiệm vụ.
              </Box>
            </Typography>

            <ModernButton
              onClick={() => router.push(`/${slug}/nhiem-vu-${targetLevel}`)}
              sx={{
                backgroundColor: "var(--lh-blood-red)",
                borderColor: "var(--lh-blood-red)",
                color: "var(--lh-on-media)",
                fontWeight: 800,
                fontFamily: "var(--font-display)",
                fontSize: "1.05rem",
                minHeight: 52,
                px: 3,
                width: { xs: "100%", sm: "auto" },
                whiteSpace: "nowrap",
                boxShadow: "0 6px 0 var(--lh-blood-shadow)",
                transform: "translateY(-3px)",
                "&:hover": {
                  backgroundColor: "var(--lh-blood-red)",
                  transform: "translateY(-1px)",
                  boxShadow: "0 4px 0 var(--lh-blood-shadow)",
                },
                "&:active": {
                  transform: "translateY(2px)",
                  boxShadow: "0 1px 0 var(--lh-blood-shadow)",
                },
                "@media (prefers-reduced-motion: reduce)": {
                  transition: "none !important",
                  transform: "none !important",
                },
              }}
            >
              <Box component="span" aria-hidden="true" sx={{ mr: 0.5 }}>
                ⚡
              </Box>{" "}
              {ctaLabel}
            </ModernButton>
          </Box>
        </Box>
      </Box>
    </PageContainer>
  );
}
