import Link from "next/link";
import { Heart, Lock, MessageCircle, ShoppingBag, Video } from "lucide-react";
import type { FeedPost } from "@/lib/domain/posts";
import { isAbsoluteUrl } from "@/lib/domain/media";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { VisibilityBadge } from "@/components/ui/badge";
import { currencyCLP, formatDate } from "@/lib/utils";
import { MediaViewerButton } from "@/components/feed/media-viewer";

export function PostCard({ post }: { post: FeedPost }) {
  const checkoutHref = `/checkout?type=${post.visibility === "paid" ? "purchase" : "subscription"}${
    post.visibility === "paid" ? `&postId=${post.id}` : ""
  }`;

  const previewStyle = post.is_locked
    ? undefined
    : isAbsoluteUrl(post.thumbnail_path)
    ? {
        backgroundImage: `url(${post.thumbnail_path})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : isAbsoluteUrl(post.media_path) && post.content_type !== "video"
      ? {
          backgroundImage: `url(${post.media_path})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }
      : undefined;

  return (
    <Card className="h-full overflow-hidden p-0">
      <div className="relative">
        <div
          className={`aspect-[4/5] bg-[radial-gradient(circle_at_12%_20%,rgba(255,255,255,.52),transparent_30%),linear-gradient(155deg,#f8d1e1,#f2b6cc_50%,#f4dbc3)] ${
            post.is_locked ? "scale-[1.06] blur-[12px] saturate-[0.5] brightness-[0.55]" : ""
          }`}
          style={previewStyle}
        />

        <div className="absolute left-3 top-3">
          <VisibilityBadge visibility={post.visibility} />
        </div>

        {post.content_type === "video" ? (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/78 px-2 py-1 text-[11px] font-semibold text-[var(--text-strong)]">
            <Video className="h-3.5 w-3.5" />
            Video
          </div>
        ) : null}

        {post.is_locked ? (
          <div className="absolute inset-0 grid place-items-center bg-black/55 backdrop-blur-[12px]">
            <div className="rounded-2xl border border-white/55 bg-white/88 px-4 py-3 text-center shadow-lg">
              <Lock className="mx-auto mb-1 h-4 w-4 text-[var(--pink-600)]" />
              <p className="text-sm font-semibold text-[var(--text-strong)]">Contenido exclusivo</p>
              <p className="text-xs text-[var(--text-soft)]">Suscríbete o compra para ver completo</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex h-[230px] flex-col gap-4 p-5">
        <div className="min-h-[76px] space-y-1">
          <Link href={`/post/${post.id}`} className="block">
            <h3 className="text-lg font-semibold text-[var(--text-strong)]">{post.title}</h3>
          </Link>
          <p className="line-clamp-2 text-sm text-[var(--text-soft)]">{post.description}</p>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-soft)]">
          <p>{formatDate(post.created_at)}</p>
          {post.price ? <p className="font-semibold">{currencyCLP(post.price)}</p> : null}
        </div>

        <div className="flex items-center gap-4 text-sm text-[var(--text-soft)]">
          <span className="inline-flex items-center gap-1">
            <Heart className="h-4 w-4" /> {post.likes_count}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-4 w-4" /> {post.comments_count}
          </span>
        </div>

        <div className="mt-auto flex flex-wrap gap-2">
          <MediaViewerButton
            postId={post.id}
            contentType={post.content_type}
            mediaPath={post.media_path}
            isLocked={post.is_locked}
            checkoutHref={checkoutHref}
          />

          {post.is_locked ? (
            <Link href={checkoutHref}>
              <Button variant="gold" size="sm" className="min-w-[128px]">
                <ShoppingBag className="h-4 w-4" />
                Desbloquear
              </Button>
            </Link>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
