"use client";

import { Box, ButtonBase, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useAudio, useMusicScene } from "@/audio/AudioProvider";
import { SparkleIcon, StarIcon } from "@/components/icons";
import ModernButton from "@/components/ModernButton";
import ModernPanel from "@/components/ModernPanel";
import PageContainer from "@/components/PageContainer";
import RelicBadgeIcon from "@/features/certificate/RelicBadgeIcon";
import Confetti from "@/features/shell/Confetti";
import { PageHeading } from "@/features/shell/RouteGuard";
import { useProgress, useProgressDispatch } from "@/storage/ProgressProvider";
import { tokens } from "@/styles/color";

export default function TreasureChest() {
  const router = useRouter();
  const state = useProgress();
  const dispatch = useProgressDispatch();
  const { play } = useAudio();
  useMusicScene();
  const [opened, setOpened] = useState(false);
  const busy = useRef(false);

  if (state.status !== "ready") return null;
  const hasCertificate = state.progress.certificateIssuedAt !== null;

  const open = async () => {
    if (busy.current) return;
    busy.current = true;
    setOpened(true);
    play("success");
    if (hasCertificate) {
      router.push("/giay-chung-nhan");
      return;
    }
    await dispatch({ type: "issueCertificate" });
    // The map plays Hồng Hồng's hop to the treasure island; the certificate is one tap away there.
    router.push("/ban-do");
  };

  return (
    <PageContainer tier="focus">
      {opened && <Confetti count={75} />}
      {/* The 1000 focus column stays; the card keeps its 720 reading measure (spec O2). */}
      <Box sx={{ maxWidth: tokens.layout.reading, mx: "auto" }}>
        <ModernPanel sx={{ borderTop: "4px solid var(--lh-relic-gold)", textAlign: "center" }}>
          <Box sx={{ display: "grid", gap: 2, justifyItems: "center" }}>
            <Typography
              variant="overline"
              sx={{ color: "var(--lh-blood-red)", fontWeight: 700, letterSpacing: "0.08em" }}
            >
              CẢ BA NGUỒN SỨC MẠNH ĐÃ KHÔI PHỤC
            </Typography>
            <PageHeading sx={{ fontSize: { xs: "1.75rem", sm: "2.5rem" } }}>
              <StarIcon size={32} sx={{ color: "var(--lh-relic-gold)", mr: 1 }} />
              KHO BÁU{" "}
              <Box component="span" sx={{ color: "var(--lh-relic-gold)" }}>
                SỰ SỐNG
              </Box>
            </PageHeading>
            <Typography sx={{ color: "text.secondary", maxWidth: 520 }}>
              Bạn đã vượt qua mọi thử thách! Bên trong chiếc rương là phần thưởng đặc biệt dành cho
              nhà thám hiểm.
            </Typography>
            <ButtonBase
              aria-label="Mở rương kho báu"
              onClick={open}
              sx={{
                width: 160,
                height: 160,
                display: "flex",
                gap: 0.5,
                borderRadius: "50%",
                border: "3px solid var(--lh-relic-gold)",
                backgroundColor: "background.default",
                transition: "transform 200ms",
                "&:hover": { transform: "scale(1.05)" },
                "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "primary.main" },
                "@media (prefers-reduced-motion: reduce)": { transition: "none" },
              }}
            >
              <RelicBadgeIcon kind="drop" size={36} />
              <RelicBadgeIcon kind="shield" size={36} />
              <RelicBadgeIcon kind="heart" size={36} />
            </ButtonBase>
            <ModernButton
              startIcon={<SparkleIcon size={20} />}
              onClick={open}
              sx={{ minHeight: 44 }}
            >
              MỞ KHO BÁU
            </ModernButton>
          </Box>
        </ModernPanel>
      </Box>
    </PageContainer>
  );
}
