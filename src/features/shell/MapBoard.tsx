"use client";

import { Box, ButtonBase, Typography } from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMusicScene } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import ModernChip from "@/components/ModernChip";
import PageContainer from "@/components/PageContainer";
import { CHAPTERS } from "@/content/chapters";
import { isChapterUnlocked } from "@/domain/progression";
import { clearedCount, totalScore } from "@/domain/scoring";
import { useProgress } from "@/storage/ProgressProvider";
import { PageHeading } from "./RouteGuard";

export default function MapBoard() {
  const router = useRouter();
  const state = useProgress();
  useMusicScene();

  if (state.status !== "ready" || state.progress.player === null) return null;
  const p = state.progress;
  const playerName = state.progress.player.name;
  const cleared = clearedCount(p);
  const allDone = cleared === CHAPTERS.length;
  const hasCertificate = p.certificateIssuedAt !== null;

  return (
    <PageContainer tier="content">
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 2,
          mb: 3,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="overline"
            sx={{ color: "primary.main", fontWeight: 700, letterSpacing: "0.08em" }}
          >
            HỒNG HỒNG CHÀO ĐÓN BẠN
          </Typography>
          <PageHeading sx={{ fontSize: { xs: "2rem", sm: "2.5rem" } }}>
            BẢN ĐỒ{" "}
            <Box component="span" sx={{ color: "var(--lh-blood-red)" }}>
              PHIÊU LƯU
            </Box>
          </PageHeading>
          <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
            Xin chào {playerName}! Thu thập đủ ba bảo vật để giải cứu cơ thể.
          </Typography>
        </Box>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          <ModernChip tone="brand" label={`Đã giải cứu ${cleared} / ${CHAPTERS.length}`} />
          <ModernChip tone="neutral" label={`⭐ ${totalScore(p)} / 300`} />
        </Box>
      </Box>

      <Box
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
          boxShadow: 1,
        }}
      >
        <Box
          component="ul"
          sx={{
            listStyle: "none",
            m: 0,
            p: 0,
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(3, minmax(0, 1fr))" },
            gap: 2.5,
          }}
        >
          {CHAPTERS.map((ch) => {
            const complete = p.chapters[ch.slug].clearedAt !== null;
            const unlocked = isChapterUnlocked(p, ch.slug);
            return (
              <li key={ch.slug}>
                <ButtonBase
                  disabled={!unlocked}
                  onClick={() => router.push(`/${ch.slug}`)}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "stretch",
                    textAlign: "left",
                    width: "100%",
                    minHeight: 44,
                    overflow: "hidden",
                    borderRadius: 3,
                    border: "2px solid",
                    borderColor: complete ? "var(--lh-relic-gold)" : "divider",
                    backgroundColor: "background.default",
                    transition: "transform 200ms, box-shadow 200ms",
                    "&:not(.Mui-disabled):hover": { transform: "translateY(-3px)", boxShadow: 3 },
                    "&.Mui-disabled": { opacity: 0.6 },
                    "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "primary.main" },
                    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                  }}
                >
                  <Box
                    sx={{
                      position: "relative",
                      aspectRatio: "16 / 9",
                      filter: unlocked ? "none" : "grayscale(1)",
                    }}
                  >
                    <Image
                      src={ch.image}
                      alt=""
                      fill
                      sizes="(max-width: 900px) 100vw, 360px"
                      style={{ objectFit: "cover" }}
                    />
                  </Box>
                  <Box sx={{ p: 2 }}>
                    <Typography
                      component="strong"
                      sx={{
                        display: "block",
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        fontSize: "1.2rem",
                        lineHeight: 1.2,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {ch.name}
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                      {ch.label}
                    </Typography>
                    <Typography
                      component="span"
                      sx={{
                        display: "block",
                        fontWeight: 700,
                        fontSize: "0.875rem",
                        color: complete
                          ? "success.dark"
                          : unlocked
                            ? "primary.main"
                            : "text.secondary",
                      }}
                    >
                      {complete ? "✓ Đã giải cứu" : unlocked ? "▶ Khám phá" : "🔒 Khóa"}
                    </Typography>
                  </Box>
                </ButtonBase>
              </li>
            );
          })}
        </Box>

        <Box
          sx={{
            mt: 3,
            pt: 2,
            borderTop: "1px dashed",
            borderColor: "divider",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box>
            <Typography
              variant="overline"
              sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: "0.08em" }}
            >
              TÚI BẢO VẬT
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              {CHAPTERS.map((ch) => {
                const have = p.chapters[ch.slug].clearedAt !== null;
                return (
                  <Box
                    key={ch.slug}
                    role="img"
                    aria-label={`${ch.relicName}: ${have ? "đã có" : "chưa có"}`}
                    title={ch.relicName}
                    sx={{
                      width: 48,
                      height: 48,
                      display: "grid",
                      placeItems: "center",
                      fontSize: 26,
                      borderRadius: "50%",
                      border: "2px solid",
                      borderColor: have ? "var(--lh-relic-gold)" : "divider",
                      backgroundColor: have ? "background.paper" : "action.hover",
                      opacity: have ? 1 : 0.45,
                      filter: have ? "none" : "grayscale(1)",
                    }}
                  >
                    {ch.relicSymbol}
                  </Box>
                );
              })}
            </Box>
          </Box>
          <Typography variant="body2" sx={{ color: "text.secondary", maxWidth: 360 }}>
            🔒 Hoàn thành vùng đất trước để mở khóa vùng tiếp theo
          </Typography>
        </Box>

        <Box
          sx={{
            mt: 3,
            p: 2,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 2,
            borderRadius: 2,
            border: "2px solid",
            borderColor: allDone ? "var(--lh-relic-gold)" : "divider",
            backgroundColor: "background.default",
          }}
        >
          <Box aria-hidden sx={{ fontSize: 48, lineHeight: 1 }}>
            {allDone ? "🎁" : "🔒"}
          </Box>
          <Box sx={{ flex: "1 1 220px", minWidth: 0 }}>
            <Typography component="strong" sx={{ display: "block", fontWeight: 700 }}>
              {allDone ? "ĐÃ TÌM ĐỦ 3 BẢO VẬT!" : "RƯƠNG KHO BÁU SỰ SỐNG"}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {allDone
                ? "Cánh cổng cuối đã sẵn sàng. Hãy giải mã kho báu!"
                : `Còn ${CHAPTERS.length - cleared} bảo vật nữa để mở kho báu.`}
            </Typography>
          </Box>
          <ModernButton
            disabled={!allDone}
            onClick={() => router.push(hasCertificate ? "/giay-chung-nhan" : "/cua-ai-cuoi")}
            sx={{ minHeight: 44 }}
          >
            {hasCertificate
              ? "🏆 XEM GIẤY CHỨNG NHẬN"
              : allDone
                ? "🔑 MỞ CỔNG KHO BÁU"
                : "🔒 Chưa mở khóa"}
          </ModernButton>
        </Box>
      </Box>

      <Typography variant="body2" sx={{ color: "text.secondary", mt: 2 }}>
        Học sinh có thể mở lại các chặng đã hoàn thành để ôn tập và cải thiện kết quả. Tiến độ của
        bạn được lưu tự động.
      </Typography>
    </PageContainer>
  );
}
