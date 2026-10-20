import type { NextFontWithVariable } from "next/dist/compiled/@next/font";
import { Baloo_2, Be_Vietnam_Pro, EB_Garamond, Grenze_Gotisch } from "next/font/google";

export const fontDisplay = Baloo_2({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-display",
});

export const fontBody = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
});

const fontCertTitle = Grenze_Gotisch({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-cert-title",
});

const fontCertBody = EB_Garamond({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-cert-body",
});

/** Certificate fonts: exposed so the canvas renderer can wait for them (`.load()`). */
export const certFonts: { title: NextFontWithVariable; body: NextFontWithVariable } = {
  title: fontCertTitle,
  body: fontCertBody,
};
