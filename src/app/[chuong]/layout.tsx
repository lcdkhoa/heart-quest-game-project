import type { ReactNode } from "react";
import { CHAPTERS } from "@/content/chapters";

export const dynamicParams = false;

export function generateStaticParams() {
  return CHAPTERS.map((c) => ({ chuong: c.slug }));
}

export default function ChapterLayout({ children }: { children: ReactNode }) {
  return children;
}
