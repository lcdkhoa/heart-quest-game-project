import type { Metadata } from "next";
import type { ReactNode } from "react";
import { certFonts, fontBody, fontDisplay } from "./fonts";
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
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
