import { notFound } from "next/navigation";
import { CHAPTERS, getChapter, parseLevelSegment } from "@/content/chapters";
import LevelPlayer from "@/features/level/LevelPlayer";
import RouteGuard from "@/features/shell/RouteGuard";

export const dynamicParams = false;

export function generateStaticParams() {
  return CHAPTERS.flatMap((c) =>
    c.levels.map((l) => ({ chuong: c.slug, nhiemVu: `nhiem-vu-${l.index}` })),
  );
}

export default async function LevelPage({
  params,
}: {
  params: Promise<{ chuong: string; nhiemVu: string }>;
}) {
  const { chuong, nhiemVu } = await params;
  const chapter = getChapter(chuong);
  if (!chapter) notFound();
  const level = parseLevelSegment(nhiemVu, chapter);
  if (level === null) notFound();
  return (
    <RouteGuard route={{ kind: "level", chapter: chapter.slug, level }}>
      <LevelPlayer key={`${chapter.slug}-${level}`} slug={chapter.slug} level={level} />
    </RouteGuard>
  );
}
