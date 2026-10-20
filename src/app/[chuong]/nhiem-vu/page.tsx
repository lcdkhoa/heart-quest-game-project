import { notFound } from "next/navigation";
import { getChapter } from "@/content/chapters";
import ChapterBrief from "@/features/shell/ChapterBrief";
import RouteGuard from "@/features/shell/RouteGuard";

export default async function BriefPage({ params }: { params: Promise<{ chuong: string }> }) {
  const chapter = getChapter((await params).chuong);
  if (!chapter) notFound();
  return (
    <RouteGuard route={{ kind: "brief", chapter: chapter.slug }}>
      <ChapterBrief slug={chapter.slug} />
    </RouteGuard>
  );
}
