"use client";

import { Box, Typography } from "@mui/material";
import { getImageProps } from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import ModernButton from "@/components/ModernButton";
import ModernTextField from "@/components/ModernTextField";
import { CompassIcon } from "@/components/icons";
import { MAX_CLASS_LENGTH, MAX_NAME_LENGTH, validatePlayer } from "@/domain/player";
import { useProgressDispatch } from "@/storage/ProgressProvider";
import Hud from "./Hud";
import { PageHeading } from "./RouteGuard";

/** Mobile art switches in at this width (matches the sx breakpoint below). */
const MOBILE_MAX = 700;
const MOBILE_Q = `(max-width: ${MOBILE_MAX}px)`;

const hudGlass = "var(--lh-hud-glass)";

/** Mockup field: linen fill, 2px border, 14px radius, 48px tall. */
const fieldSx = {
  "& .MuiOutlinedInput-root": {
    minHeight: 48,
    borderRadius: "14px",
    backgroundColor: "background.default",
  },
  "& .MuiOutlinedInput-notchedOutline": { borderWidth: 2, borderColor: "divider" },
} as const;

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

  // Art direction: portrait art on phones, landscape art elsewhere; both decorative.
  const desktop = getImageProps({
    src: "/images/home/bg-desktop.webp",
    alt: "",
    width: 1672,
    height: 941,
    fetchPriority: "high",
    loading: "eager",
  }).props;
  const mobile = getImageProps({
    src: "/images/home/bg-mobile.webp",
    alt: "",
    width: 941,
    height: 1672,
  }).props;

  return (
    <Box
      component="main"
      aria-label="Màn chào"
      sx={{
        position: "relative",
        overflow: "hidden",
        isolation: "isolate",
        width: "100%",
        flex: 1,
        minHeight: "clamp(640px, 56.25vw, 940px)",
        backgroundColor: "var(--lh-scene-sky-portrait)",
        [`@media ${MOBILE_Q}`]: { minHeight: 0 },
      }}
    >
      <Box
        component="picture"
        aria-hidden
        sx={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          "& img": {
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "70% 100%",
            display: "block",
          },
          [`@media ${MOBILE_Q}`]: {
            "& img": {
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              width: "100%",
              height: "auto",
              objectFit: "fill",
              WebkitMaskImage: "linear-gradient(transparent, #000 10%)",
              maskImage: "linear-gradient(transparent, #000 10%)",
            },
          },
        }}
      >
        <source media={MOBILE_Q} srcSet={mobile.srcSet ?? mobile.src} />
        {/* eslint-disable-next-line @next/next/no-img-element -- art direction needs a raw <img> inside <picture> */}
        <img {...desktop} alt="" />
      </Box>

      <Box
        sx={{
          maxWidth: 1200,
          mx: "auto",
          px: 2,
          pt: 2,
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        <Hud floating />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: "minmax(0, 1.05fr) minmax(0, 0.95fr)",
            },
            gap: 3,
            alignItems: "end",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2.25,
              minWidth: 0,
              pb: { xs: 0, md: 6 },
            }}
          >
            <Box
              sx={{
                alignSelf: "flex-start",
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                px: 1.75,
                py: 0.75,
                borderRadius: 999,
                backgroundColor: hudGlass,
                color: "primary.main",
                fontSize: "0.72rem",
                fontWeight: 700,
                letterSpacing: "0.1em",
              }}
            >
              <CompassIcon size={16} />
              TRÒ CHƠI PHIÊU LƯU TƯƠNG TÁC · KHTN 8
            </Box>

            <PageHeading
              sx={{
                m: 0,
                transform: "rotate(-3deg)",
                transformOrigin: "left center",
                letterSpacing: 0,
                lineHeight: 1,
              }}
            >
              <Box
                component="span"
                sx={{
                  display: "block",
                  fontWeight: 800,
                  fontSize: "clamp(3rem, 8.4vw, 6.4rem)",
                  lineHeight: 1.02,
                  pt: "0.12em",
                  color: "var(--lh-title-fill)",
                  WebkitTextStroke: "0.15em var(--lh-title-stroke)",
                  paintOrder: "stroke fill",
                  textShadow: "0 0.09em 0 var(--lh-title-drop)",
                  letterSpacing: "0.01em",
                  textWrap: "balance",
                }}
              >
                HỒNG HỒNG
              </Box>{" "}
              <Box
                component="span"
                sx={{
                  display: "inline-block",
                  mt: 0.75,
                  ml: "0.4em",
                  px: "34px",
                  pt: 0.5,
                  pb: 0.75,
                  fontWeight: 800,
                  fontSize: "clamp(1.15rem, 2.6vw, 1.7rem)",
                  letterSpacing: "0.08em",
                  color: "var(--lh-ribbon-text)",
                  backgroundColor: "var(--lh-ribbon)",
                  clipPath:
                    "polygon(0 0, 100% 0, calc(100% - 14px) 50%, 100% 100%, 0 100%, 14px 50%)",
                  boxShadow: "inset 0 -4px 0 var(--lh-ribbon-shadow)",
                }}
              >
                PHIÊU LƯU KÍ
              </Box>
            </PageHeading>

            <Typography
              sx={{
                alignSelf: "flex-start",
                px: 1.75,
                py: 0.5,
                borderRadius: 999,
                backgroundColor: hudGlass,
                color: "text.primary",
                fontWeight: 700,
                letterSpacing: "0.04em",
              }}
            >
              Giải cứu cơ thể · Mật mã sự sống
            </Typography>

            <Box
              sx={{
                position: "relative",
                maxWidth: 520,
                p: { xs: 2.25, sm: 2.75 },
                borderRadius: "22px",
                backgroundColor: "var(--lh-parchment)",
                border: "2px solid var(--lh-parchment-edge)",
                boxShadow: "0 8px 0 var(--lh-parchment-shadow)",
                display: "flex",
                flexDirection: "column",
                gap: 1.75,
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: -14,
                  right: 26,
                  width: 56,
                  height: 28,
                  backgroundColor: "var(--lh-ribbon)",
                  opacity: 0.85,
                  transform: "rotate(6deg)",
                  borderRadius: "3px",
                },
              }}
            >
              <Typography sx={{ color: "text.secondary" }}>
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
                    labelPlacement="above"
                    sx={fieldSx}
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
                    labelPlacement="above"
                    sx={fieldSx}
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
                  startIcon={<CompassIcon size={22} />}
                  sx={{
                    minHeight: 54,
                    px: 3.5,
                    width: { xs: "100%", sm: "auto" },
                    borderRadius: "16px",
                    backgroundColor: "var(--lh-blood-red)",
                    color: "#FFFFFF",
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: "1.1rem",
                    letterSpacing: "0.06em",
                    boxShadow: "0 6px 0 var(--lh-blood-shadow)",
                    transition: "transform 0.08s, box-shadow 0.08s, filter 0.15s",
                    "&:hover": {
                      backgroundColor: "var(--lh-blood-red)",
                      filter: "brightness(1.06)",
                    },
                    "&:active": {
                      transform: "translateY(4px)",
                      boxShadow: "0 2px 0 var(--lh-blood-shadow)",
                    },
                    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                  }}
                >
                  BẮT ĐẦU PHIÊU LƯU
                </ModernButton>
              </Box>

              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                Hành trình nhập vai phiêu lưu kỳ thú bên trong cơ thể người, nơi bạn cùng Hồng Hồng
                vượt qua các chặng thử thách kiến thức để giải mã mật mã sự sống. Tiến độ được lưu
                tự động.
              </Typography>
            </Box>

            {/* Reserves the band where Hồng Hồng stands in the portrait art. */}
            <Box
              aria-hidden
              sx={{
                display: "none",
                [`@media ${MOBILE_Q}`]: { display: "block", minHeight: "78vw" },
              }}
            />
          </Box>
          {/* Right column stays empty: Hồng Hồng lives in the background art. */}
          <Box aria-hidden sx={{ display: { xs: "none", md: "block" } }} />
        </Box>
      </Box>
    </Box>
  );
}
