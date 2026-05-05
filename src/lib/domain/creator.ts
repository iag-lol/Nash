import { demoCreator } from "@/lib/domain/demo-content";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { CreatorProfile } from "@/lib/supabase/types";

export async function getCreatorProfile() {
  const { data, error } = await supabaseAdmin
    .from("creator_profile")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return demoCreator;
  }

  return data as CreatorProfile;
}

export async function getPublicStats() {
  const [{ count: posts }, { count: videos }, { count: subscribers }, { count: likes }] =
    await Promise.all([
      supabaseAdmin.from("posts").select("id", { count: "exact", head: true }),
      supabaseAdmin
        .from("posts")
        .select("id", { count: "exact", head: true })
        .eq("content_type", "video"),
      supabaseAdmin
        .from("subscriptions")
        .select("id", { count: "exact", head: true })
        .eq("status", "active"),
      supabaseAdmin.from("likes").select("id", { count: "exact", head: true }),
    ]);

  return {
    posts: posts ?? 0,
    videos: videos ?? 0,
    subscribers: subscribers ?? 0,
    likes: likes ?? 0,
  };
}
