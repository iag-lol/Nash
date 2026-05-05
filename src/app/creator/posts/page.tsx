import Link from "next/link";
import { requireCreator } from "@/lib/domain/guards";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export default async function CreatorPostsPage() {
  const user = await requireCreator();
  const { data } = await supabaseAdmin
    .from("posts")
    .select("id, title, visibility, created_at")
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false })
    .limit(40);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Mis publicaciones</h1>
        <Link href="/creator/posts/new">
          <Button>Nueva publicación</Button>
        </Link>
      </div>

      <div className="space-y-3">
        {(data ?? []).map((post) => (
          <Card key={post.id} className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-[var(--text-strong)]">{post.title}</p>
              <p className="text-xs text-[var(--text-soft)]">{post.visibility}</p>
            </div>
            <p className="text-xs text-[var(--text-soft)]">{formatDate(post.created_at)}</p>
          </Card>
        ))}
        {!data?.length ? <Card>Aún no tienes publicaciones creadas.</Card> : null}
      </div>
    </div>
  );
}
