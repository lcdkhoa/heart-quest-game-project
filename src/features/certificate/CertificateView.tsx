"use client";

import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { certFonts } from "@/app/fonts";
import { DownloadIcon, HeartIcon, MapIcon, PrinterIcon, TableIcon } from "@/components/icons";
import ModernButton from "@/components/ModernButton";
import PageContainer from "@/components/PageContainer";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { PageHeading } from "@/features/shell/RouteGuard";
import { useProgress } from "@/storage/ProgressProvider";
import { CSV_FILENAME, toCsv } from "./csv";
import { BADGE_COLORS, BADGE_KINDS, BADGE_PATHS, BADGE_RADIUS } from "./badges";
import { certificateData, resultRows } from "./data";
import { buildCertificatePdf, downloadBlob } from "./download";
import { CERT_COPY } from "./draw";
import { PDF_FILENAME } from "./pdf";

const PDF_ERROR =
  "Không thể tạo PDF trên trình duyệt này. Bạn có thể bấm In và chọn Lưu thành PDF.";

/** Shrinks the name step by step until it fits its box (the cqw font size handles the common case). */
function useFitName(ref: RefObject<HTMLElement | null>, name: string) {
  const fit = () => {
    const el = ref.current;
    if (!el) return;
    let scale = 1;
    el.style.setProperty("--cert-name-scale", "1");
    while (el.scrollWidth > el.clientWidth && scale > 0.3) {
      scale -= 0.03;
      el.style.setProperty("--cert-name-scale", scale.toFixed(2));
    }
  };
  useLayoutEffect(fit, [name]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    let alive = true;
    void document.fonts.ready.then(() => {
      if (alive) fit();
    });
    return () => {
      alive = false;
    };
  }, [name]); // eslint-disable-line react-hooks/exhaustive-deps
}

export default function CertificateView() {
  const router = useRouter();
  const state = useProgress();
  const snackbar = useSnackbar();
  const nameRef = useRef<HTMLDivElement>(null);
  const progress = state.status === "ready" ? state.progress : null;
  const data = progress ? certificateData(progress) : null;
  useFitName(nameRef, data?.name ?? "");

  if (!progress || !data) return null;

  const downloadPdf = async () => {
    try {
      const blob = await buildCertificatePdf(data, {
        title: certFonts.title.style.fontFamily,
        body: certFonts.body.style.fontFamily,
      });
      downloadBlob(blob, PDF_FILENAME);
    } catch {
      snackbar.error(PDF_ERROR);
    }
  };

  const downloadCsv = () => {
    const csv = toCsv(resultRows(progress));
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), CSV_FILENAME);
  };

  const dateLine = CERT_COPY.dateLine(data.completedDate);

  return (
    <PageContainer
      tier="reading"
      sx={{ "@media print": { maxWidth: "none", p: 0, m: 0, display: "block" } }}
    >
      <Box className="no-print" sx={{ textAlign: "center" }}>
        <Typography
          variant="overline"
          sx={{ color: "var(--lh-blood-red)", fontWeight: 700, letterSpacing: "0.08em" }}
        >
          KHO BÁU ĐÃ ĐƯỢC MỞ
        </Typography>
        <PageHeading sx={{ fontSize: { xs: "1.5rem", sm: "2.25rem" } }}>
          GIẤY CHỨNG NHẬN{" "}
          <Box component="span" sx={{ color: "var(--lh-relic-gold)" }}>
            NHÀ THÁM HIỂM
          </Box>
        </PageHeading>
      </Box>

      <div className="cert-sheet" id="certificate">
        <div className="cert-inner">
          <div>
            <div className="cert-kicker">
              <HeartIcon size={20} sx={{ mr: "0.6cqw", width: "1.9cqw", height: "1.9cqw" }} />
              {CERT_COPY.kicker}
            </div>
            <div className="cert-title">{CERT_COPY.title}</div>
            <div className="cert-award">{CERT_COPY.award}</div>
          </div>
          <div style={{ width: "100%" }}>
            <p className="cert-granted">{CERT_COPY.grantedTo}</p>
            <div className="cert-name" ref={nameRef}>
              {data.name}
            </div>
            <div className="cert-class">{data.classLabel}</div>
          </div>
          <p className="cert-text">
            {CERT_COPY.body[0]}
            <br />
            {CERT_COPY.body[1]}
          </p>
          <div className="cert-badges" aria-hidden>
            {BADGE_KINDS.map((kind) => (
              <svg key={kind} viewBox="-48 -48 96 96" focusable="false" data-badge={kind}>
                <circle
                  r={BADGE_RADIUS}
                  fill={BADGE_COLORS.paper}
                  stroke={BADGE_COLORS.ink}
                  strokeWidth={4}
                />
                <path d={BADGE_PATHS[kind]} fill={BADGE_COLORS[kind]} />
              </svg>
            ))}
          </div>
          <div>
            <div className="cert-rank">{data.rank}</div>
            <div className="cert-score">{CERT_COPY.points(data.total)}</div>
          </div>
          <div className="cert-foot">
            <div>
              {dateLine && <div>{dateLine}</div>}
              <div>{CERT_COPY.regions}</div>
            </div>
            <div>{CERT_COPY.signature}</div>
          </div>
        </div>
      </div>

      <Box
        className="no-print"
        sx={{ display: "flex", gap: 1.5, justifyContent: "center", flexWrap: "wrap", my: 2.5 }}
      >
        <ModernButton
          startIcon={<DownloadIcon size={20} />}
          onClick={() => void downloadPdf()}
          sx={{ minHeight: 44 }}
        >
          TẢI GIẤY CHỨNG NHẬN PDF
        </ModernButton>
        <ModernButton
          buttonVariant="secondary"
          startIcon={<PrinterIcon size={20} />}
          onClick={() => window.print()}
          sx={{ minHeight: 44 }}
        >
          IN A4 NGANG
        </ModernButton>
        <ModernButton
          buttonVariant="secondary"
          startIcon={<MapIcon size={20} />}
          onClick={() => router.push("/ban-do")}
          sx={{ minHeight: 44 }}
        >
          XEM BẢN ĐỒ
        </ModernButton>
        <ModernButton
          buttonVariant="ghost"
          startIcon={<TableIcon size={20} />}
          onClick={downloadCsv}
          sx={{ minHeight: 44 }}
        >
          Xuất kết quả CSV
        </ModernButton>
      </Box>
      <Typography
        className="no-print"
        sx={{ textAlign: "center", color: "text.secondary", fontSize: 13 }}
      >
        Giấy chứng nhận được tạo ngay trên thiết bị này.
      </Typography>
    </PageContainer>
  );
}
