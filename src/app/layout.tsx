import type { Metadata } from "next";
import type { ReactNode } from "react";
import { certFonts, fontBody, fontDisplay } from "./fonts";
import Hud, { AppFooter } from "@/features/shell/Hud";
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
          <Hud />
          {children}
          <AppFooter />
        </Providers>
      </body>
    </html>
  );
}
