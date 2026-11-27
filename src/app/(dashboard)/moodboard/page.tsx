import { getMoodboardItems } from "@/actions/moodboard";
import { MoodboardClient } from "./moodboard-client";

export const dynamic = "force-dynamic";
export default async function MoodboardPage() {
  const items = await getMoodboardItems();
  return <MoodboardClient items={JSON.parse(JSON.stringify(items))} />;
}
