import { NextResponse } from "next/server";
import { z } from "zod";
import { canAccessPost } from "@/lib/domain/access";
import { isAbsoluteUrl } from "@/lib/domain/media";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

const payloadSchema = z.object({
  postId: z.string().uuid(),
  expiresIn: z.number().int().min(15).max(3600).default(120),
});

export async function POST(request: Request) {
  try {
    const body = payloadSchema.parse(await request.json());
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const allowed = await canAccessPost(user?.id ?? null, body.postId);
    if (!allowed) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const { data: post } = await supabaseAdmin
      .from("posts")
      .select("media_path")
      .eq("id", body.postId)
      .maybeSingle();

    if (!post?.media_path) {
      return NextResponse.json({ error: "Media no disponible" }, { status: 404 });
    }

    if (isAbsoluteUrl(post.media_path)) {
      return NextResponse.json({ signedUrl: post.media_path, expiresIn: body.expiresIn });
    }

    const { data, error } = await supabaseAdmin.storage
      .from("private_media")
      .createSignedUrl(post.media_path, body.expiresIn);

    if (error || !data?.signedUrl) {
      return NextResponse.json({ error: "No se pudo firmar URL" }, { status: 500 });
    }

    return NextResponse.json({ signedUrl: data.signedUrl, expiresIn: body.expiresIn });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error inesperado";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
