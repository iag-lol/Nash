import Link from "next/link";
import { notFound } from "next/navigation";
import { Heart, MessageCircle, ShoppingBag } from "lucide-react";
import { getSessionUser } from "@/lib/domain/access";
import { getPostForViewer } from "@/lib/domain/posts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, currencyCLP } from "@/lib/utils";
import { PostMediaStage } from "@/components/feed/post-media-stage";
import { MediaViewerButton } from "@/components/feed/media-viewer";

export default async function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  const post = await getPostForViewer(id, user?.id ?? null);

  if (!post) {
    notFound();
  }

  const checkoutHref = `/checkout?type=${post.visibility === "paid" ? "purchase" : "subscription"}${
    post.visibility === "paid" ? `&postId=${post.id}` : ""
  }`;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Card className="overflow-hidden p-0">
        <div className="space-y-5 p-5 md:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-3xl leading-tight text-[var(--text-strong)] md:text-4xl">{post.title}</h1>
              <p className="mt-1 text-xs text-[var(--text-soft)]">{formatDate(post.created_at)}</p>
            </div>
            {post.price ? (
              <div className="rounded-full bg-[var(--rose-100)] px-4 py-2 text-sm font-semibold text-[var(--pink-600)]">
                {currencyCLP(post.price)}
              </div>
            ) : null}
          </div>

          <PostMediaStage
            postId={post.id}
            contentType={post.content_type}
            mediaPath={post.media_path}
            isLocked={post.is_locked}
          />

          <p className="text-sm leading-7 text-[var(--text-soft)]">{post.description}</p>

          <div className="flex flex-wrap gap-2">
            <MediaViewerButton
              postId={post.id}
              contentType={post.content_type}
              mediaPath={post.media_path}
              isLocked={post.is_locked}
              checkoutHref={checkoutHref}
            />
            <Button variant="outline">
              <Heart className="h-4 w-4" />
              Me gusta
            </Button>
            <Button variant="outline">
              <MessageCircle className="h-4 w-4" />
              Comentarios
            </Button>
            {post.is_locked ? (
              <Link href={checkoutHref}>
                <Button variant="gold">
                  <ShoppingBag className="h-4 w-4" />
                  Desbloquear
                </Button>
              </Link>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
}
