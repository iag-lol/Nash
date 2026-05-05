import { canAccessPost, hasPurchasedPost, hasActiveSubscription } from "@/lib/domain/access";
import { getDemoFeed } from "@/lib/domain/demo-content";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { Post } from "@/lib/supabase/types";

export interface FeedPost extends Post {
  is_locked: boolean;
}

function redactMedia(post: Post): Post {
  return {
    ...post,
    media_path: null,
    thumbnail_path: null,
  };
}

function asLocked(post: Post): FeedPost {
  return {
    ...redactMedia(post),
    is_locked: true,
  };
}

function asOpen(post: Post): FeedPost {
  return {
    ...post,
    is_locked: false,
  };
}

export async function listFeedPosts(userId: string | null) {
  const { data, error } = await supabaseAdmin
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(40);

  if (error || !data || data.length === 0) {
    return getDemoFeed(userId);
  }

  const posts = data as Post[];

  if (!userId) {
    return posts.map((post) =>
      post.visibility === "subscribers" || post.visibility === "paid" ? asLocked(post) : asOpen(post),
    );
  }

  const hasSubscription = await hasActiveSubscription(userId);

  return Promise.all(
    posts.map(async (post) => {
      if (post.visibility === "subscribers") {
        return hasSubscription ? asOpen(post) : asLocked(post);
      }

      if (post.visibility === "paid") {
        const purchased = await hasPurchasedPost(userId, post.id);
        return purchased ? asOpen(post) : asLocked(post);
      }

      return asOpen(post);
    }),
  );
}

export async function getPostForViewer(postId: string, userId: string | null) {
  const { data, error } = await supabaseAdmin
    .from("posts")
    .select("*")
    .eq("id", postId)
    .maybeSingle();

  if (error || !data) {
    const demo = getDemoFeed(userId).find((post) => post.id === postId);
    return demo ?? null;
  }

  const post = data as Post;
  const hasAccess = await canAccessPost(userId, post.id);

  return hasAccess ? asOpen(post) : asLocked(post);
}
