"use client";

import { Box, Typography } from "@mui/material";
import Link from "next/link";
import { CompassIcon, MapIcon } from "@/components/icons";
import ModernButton from "@/components/ModernButton";
import PageContainer from "@/components/PageContainer";

export default function NotFound() {
  return (
    <PageContainer tier="reading" sx={{ textAlign: "center" }}>
      <Box sx={{ color: "var(--lh-blood-red)", mb: 1 }}>
        <CompassIcon size={56} />
      </Box>
      <Typography
        component="h1"
        sx={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "2rem", mb: 1 }}
      >
        Không tìm thấy trang
      </Typography>
      <Typography sx={{ color: "text.secondary", mb: 3 }}>
        Hồng Hồng đã đi lạc khỏi bản đồ. Hãy quay lại để tiếp tục cuộc phiêu lưu nhé!
      </Typography>
      <ModernButton
        component={Link}
        href="/ban-do"
        startIcon={<MapIcon size={20} />}
        sx={{ minHeight: 48 }}
      >
        VỀ BẢN ĐỒ
      </ModernButton>
    </PageContainer>
  );
}
