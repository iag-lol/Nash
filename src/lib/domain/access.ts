import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getServerEnv } from "@/lib/env";

async function syncAdminRole(userId: string, email: string | undefined) {
  if (!email) return;

  const adminEmails = (getServerEnv().ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (!adminEmails.length || !adminEmails.includes(email.toLowerCase())) {
    return;
  }

  await supabaseAdmin
    .from("profiles")
    .update({ role: "admin" })
    .eq("user_id", userId)
    .neq("role", "admin");
}

export async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await syncAdminRole(user.id, user.email);
  }

  return user;
}

export async function hasActiveSubscription(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "active")
    .gt("end_date", new Date().toISOString())
    .limit(1)
    .maybeSingle();

  if (error) return false;
  return Boolean(data);
}

export async function hasPurchasedPost(userId: string, postId: string) {
  const { data, error } = await supabaseAdmin
    .from("purchases")
    .select("id, access_expires_at")
    .eq("user_id", userId)
    .eq("post_id", postId)
    .eq("status", "paid")
    .limit(1)
    .maybeSingle();

  if (error || !data) return false;
  if (!data.access_expires_at) return true;
  return new Date(data.access_expires_at).getTime() > Date.now();
}

export async function canAccessPost(userId: string | null, postId: string) {
  const { data: post, error } = await supabaseAdmin
    .from("posts")
    .select("id, visibility")
    .eq("id", postId)
    .maybeSingle();

  if (error || !post) return false;

  if (post.visibility === "public" || post.visibility === "teaser") {
    return true;
  }

  if (!userId) {
    return false;
  }

  if (post.visibility === "subscribers") {
    return hasActiveSubscription(userId);
  }

  if (post.visibility === "paid") {
    return hasPurchasedPost(userId, postId);
  }

  return false;
}

export async function getUserRole(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return "user";
  return data.role as "admin" | "creator" | "subscriber" | "user";
}

export async function getSessionContext() {
  const user = await getSessionUser();
  if (!user) {
    return { user: null, role: null as null };
  }

  const role = await getUserRole(user.id);
  return { user, role };
}
