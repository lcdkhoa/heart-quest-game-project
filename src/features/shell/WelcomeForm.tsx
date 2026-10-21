"use client";

import { Box, Stack, Typography } from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import ModernButton from "@/components/ModernButton";
import ModernPanel from "@/components/ModernPanel";
import ModernTextField from "@/components/ModernTextField";
import PageContainer from "@/components/PageContainer";
import { MAX_CLASS_LENGTH, MAX_NAME_LENGTH, validatePlayer } from "@/domain/player";
import { useProgressDispatch } from "@/storage/ProgressProvider";
import { PageHeading } from "./RouteGuard";

const ORBS = [
  { icon: "🛡️", top: "8%", left: "6%" },
  { icon: "🏆", top: "62%", right: "6%" },
  { icon: "💖", bottom: "6%", left: "10%" },
] as const;

export default function WelcomeForm() {
  const router = useRouter();
  const dispatch = useProgressDispatch();
  const nameRef = useRef<HTMLInputElement>(null);
  const classRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<{ name?: string; className?: string }>({});
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const result = validatePlayer(nameRef.current?.value ?? "", classRef.current?.value ?? "");
    if (!result.ok) {
      setErrors({ [result.field]: result.message });
      (result.field === "name" ? nameRef : classRef).current?.focus();
      return;
    }
    setErrors({});
    setBusy(true);
    await dispatch({ type: "setPlayer", player: result.value });
    router.replace("/ban-do");
  }

  return (
    <PageContainer tier="content">
      <ModernPanel
        bodyPadding={false}
        sx={{ borderTop: "4px solid var(--lh-relic-gold)", boxShadow: 1 }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1.1fr) minmax(0, 0.9fr)" },
            gap: { xs: 3, md: 5 },
            p: { xs: 2.5, md: 5 },
            alignItems: "center",
          }}
        >
          <Box>
            <Typography
              variant="overline"
              sx={{ color: "primary.main", fontWeight: 700, letterSpacing: "0.08em" }}
            >
              TRÒ CHƠI PHIÊU LƯU TƯƠNG TÁC · KHTN 8
            </Typography>
            <PageHeading sx={{ fontSize: { xs: "2.25rem", sm: "3rem" }, my: 1 }}>
              GIẢI CỨU
              <br />
              <Box component="span" sx={{ color: "var(--lh-blood-red)" }}>
                CƠ THỂ
              </Box>
              <br />
              <Box component="span" sx={{ color: "primary.main" }}>
                MẬT MÃ SỰ SỐNG
              </Box>
            </PageHeading>
            <Typography sx={{ color: "text.secondary", mb: 3, maxWidth: 560 }}>
              Ba nguồn năng lượng duy trì sự sống đã bị phong ấn! Cùng Hồng Hồng du hành qua Vương
              quốc Máu, Pháo đài Miễn dịch và Mê cung Trái tim để tìm đủ ba bảo vật và mở kho báu
              cuối cùng.
            </Typography>

            <Box component="form" noValidate onSubmit={onSubmit}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "minmax(0, 1fr)",
                    sm: "minmax(0, 2fr) minmax(0, 1fr)",
                  },
                  gap: 2,
                  mb: 2,
                }}
              >
                <ModernTextField
                  id="studentName"
                  label="Tên nhà thám hiểm"
                  placeholder="Nhập họ và tên"
                  required
                  autoComplete="name"
                  inputRef={nameRef}
                  error={Boolean(errors.name)}
                  helperText={errors.name}
                  slotProps={{ htmlInput: { maxLength: MAX_NAME_LENGTH + 20 } }}
                  fullWidth
                />
                <ModernTextField
                  id="studentClass"
                  label="Lớp"
                  placeholder="Ví dụ: 8A1"
                  inputRef={classRef}
                  error={Boolean(errors.className)}
                  helperText={errors.className}
                  slotProps={{ htmlInput: { maxLength: MAX_CLASS_LENGTH + 20 } }}
                  fullWidth
                />
              </Box>
              <ModernButton
                type="submit"
                disabled={busy}
                sx={{ minHeight: 48, px: 3, width: { xs: "100%", sm: "auto" } }}
              >
                🚀 BẮT ĐẦU PHIÊU LƯU
              </ModernButton>
            </Box>

            <Typography variant="body2" sx={{ color: "text.secondary", mt: 2.5 }}>
              Hành trình nhập vai phiêu lưu kỳ thú bên trong cơ thể người, nơi bạn cùng Hồng Hồng
              vượt qua các chặng thử thách kiến thức để giải mã mật mã sự sống. Tiến độ được lưu tự
              động.
            </Typography>
          </Box>

          <Box sx={{ position: "relative", minWidth: 0 }}>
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
                src="/images/chapter1.jpg"
                alt="Hồng Hồng, tế bào hồng cầu dẫn đường"
                fill
                sizes="(max-width: 900px) 100vw, 480px"
                style={{ objectFit: "cover" }}
                priority
              />
            </Box>
            {ORBS.map((o) => (
              <Stack
                key={o.icon}
                aria-hidden
                sx={{
                  position: "absolute",
                  width: 44,
                  height: 44,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  backgroundColor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                  boxShadow: 2,
                  fontSize: 22,
                  ...o,
                }}
              >
                {o.icon}
              </Stack>
            ))}
          </Box>
        </Box>
      </ModernPanel>
    </PageContainer>
  );
}
