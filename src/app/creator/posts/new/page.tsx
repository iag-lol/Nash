import { requireCreator } from "@/lib/domain/guards";
import { NewPostForm } from "@/components/creator/new-post-form";

export default async function CreatorNewPostPage() {
  await requireCreator();
  return <NewPostForm />;
}
