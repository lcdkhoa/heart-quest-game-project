import type { Metadata } from "next";
import type { ReactNode } from "react";
import { certFonts, fontBody, fontDisplay } from "./fonts";
import Hud, { AppFooter } from "@/features/shell/Hud";
import SceneBackdrop from "@/features/stage/SceneBackdrop";
import Providers from "./Providers";

export const metadata: Metadata = {
  title: "Hồng Hồng phiêu lưu kí · Heart Quest",
};

const fontClasses = [
  fontDisplay.variable,
  fontBody.variable,
  certFonts.title.variable,
  certFonts.body.variable,
].join(" ");

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={fontClasses}>
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100dvh" }}>
        <Providers>
          <SceneBackdrop />
          {/*
            Content sits above the fixed scene. Stacking only (relative + z-index): no transform,
            filter, isolation or backdrop-filter here, they would re-anchor the fixed overlays
            (confetti, gate ghost, bottom sheet) to this box (quest-stage spec §1).
          */}
          <div
            style={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              flexDirection: "column",
              flex: "1 0 auto",
            }}
          >
            <Hud />
            {children}
            <AppFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
