import { notFound } from "next/navigation";
import { STORIES } from "../../lib/stories";
import StoryExplorer from "../../components/StoryExplorer";
import StoryWalk from "../../components/StoryWalk";

export default async function StoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const story = STORIES[id];
  if (!story) notFound();

  // Ada gambar map -> mode jalan (D-pad). Tidak ada -> mode tap spot.
  return story.map ? <StoryWalk story={story} /> : <StoryExplorer story={story} />;
}
