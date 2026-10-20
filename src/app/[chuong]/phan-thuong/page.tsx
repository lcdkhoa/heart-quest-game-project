import { notFound } from "next/navigation";
import { getChapter } from "@/content/chapters";
import ChapterReward from "@/features/shell/ChapterReward";
import RouteGuard from "@/features/shell/RouteGuard";

export default async function RewardPage({ params }: { params: Promise<{ chuong: string }> }) {
  const chapter = getChapter((await params).chuong);
  if (!chapter) notFound();
  return (
    <RouteGuard route={{ kind: "reward", chapter: chapter.slug }}>
      <ChapterReward slug={chapter.slug} />
    </RouteGuard>
  );
}
