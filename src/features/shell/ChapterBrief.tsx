"use client";

import { Box, Typography } from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ModernButton from "@/components/ModernButton";
import ModernPanel from "@/components/ModernPanel";
import PageContainer from "@/components/PageContainer";
import { getChapter } from "@/content/chapters";
import type { ChapterSlug } from "@/content/types";
import { firstUnpassedLevel } from "@/domain/progression";
import { useProgress } from "@/storage/ProgressProvider";
import { PageHeading } from "./RouteGuard";

export default function ChapterBrief({ slug }: { slug: ChapterSlug }) {
  const router = useRouter();
  const state = useProgress();
  const chapter = getChapter(slug);
  if (state.status !== "ready" || chapter === undefined) return null;
  const next = firstUnpassedLevel(state.progress, slug) ?? 1;

  return (
    <PageContainer tier="content">
      <ModernPanel bodyPadding={false} sx={{ borderTop: "4px solid var(--lh-blood-red)" }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 0.9fr) minmax(0, 1.1fr)" },
            gap: { xs: 3, md: 4 },
            p: { xs: 2.5, md: 4 },
            alignItems: "center",
          }}
        >
          <Box
            sx={{
              position: "relative",
              aspectRatio: "16 / 9",
              borderRadius: 3,
              overflow: "hidden",
              border: "2px solid var(--lh-relic-gold)",
            }}
          >
            <Image
              src={chapter.image}
              alt="Hồng Hồng dẫn đường"
              fill
              sizes="(max-width: 900px) 100vw, 480px"
              style={{ objectFit: "cover" }}
            />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="overline"
              sx={{ color: "var(--lh-blood-red)", fontWeight: 700, letterSpacing: "0.08em" }}
            >
              {chapter.theme}
            </Typography>
            <PageHeading sx={{ fontSize: { xs: "2rem", sm: "2.5rem" }, mb: 1.5 }}>
              {chapter.name}
            </PageHeading>
            <Typography sx={{ color: "text.secondary", mb: 2.5 }}>{chapter.intro}</Typography>

            <Box
              component="ol"
              sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1, mb: 3 }}
            >
              {chapter.levels.map((l) => (
                <Box
                  key={l.index}
                  component="li"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    p: 1.25,
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    backgroundColor: "background.default",
                  }}
                >
                  <Box
                    aria-hidden
                    sx={{
                      flexShrink: 0,
                      width: 32,
                      height: 32,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "50%",
                      fontWeight: 700,
                      color: "primary.contrastText",
                      backgroundColor: "primary.main",
                    }}
                  >
                    {l.index}
                  </Box>
                  <Typography component="b" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
                    {l.title}
                  </Typography>
                </Box>
              ))}
            </Box>

            <ModernButton
              onClick={() => router.push(`/${slug}/nhiem-vu-${next}`)}
              sx={{ minHeight: 48, px: 3, width: { xs: "100%", sm: "auto" } }}
            >
              ⚡ VƯỢT THỬ THÁCH
            </ModernButton>
            <Typography variant="body2" sx={{ color: "text.secondary", mt: 2 }}>
              Mỗi thử thách hoàn thành sẽ đưa bạn gần hơn tới bảo vật của vùng đất này.
            </Typography>
          </Box>
        </Box>
      </ModernPanel>
    </PageContainer>
  );
}
