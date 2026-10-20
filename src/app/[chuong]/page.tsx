import { notFound } from "next/navigation";
import { getChapter } from "@/content/chapters";
import RouteGuard from "@/features/shell/RouteGuard";
import ChapterVideo from "@/features/video/ChapterVideo";

export default async function VideoPage({ params }: { params: Promise<{ chuong: string }> }) {
  const chapter = getChapter((await params).chuong);
  if (!chapter) notFound();
  return (
    <RouteGuard route={{ kind: "video", chapter: chapter.slug }}>
      <ChapterVideo key={chapter.slug} slug={chapter.slug} />
    </RouteGuard>
  );
}
