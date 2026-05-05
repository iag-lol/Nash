"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/browser";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function getExt(file: File) {
  const segments = file.name.split(".");
  return segments.length > 1 ? segments.pop() : "bin";
}

export function NewPostForm() {
  const [loading, setLoading] = useState(false);

  const submit = async (formData: FormData) => {
    setLoading(true);
    const supabase = createClient();

    const title = String(formData.get("title") ?? "");
    const description = String(formData.get("description") ?? "");
    const visibility = String(formData.get("visibility") ?? "public");
    const priceValue = String(formData.get("price") ?? "");
    const teaserValue = String(formData.get("teaser_duration") ?? "");
    const mediaFile = formData.get("media") as File | null;
    const thumbFile = formData.get("thumbnail") as File | null;

    const { data: authData } = await supabase.auth.getUser();
    const creatorId = authData.user?.id;

    if (!creatorId) {
      toast.error("Debes iniciar sesión.");
      setLoading(false);
      return;
    }

    let contentType: "image" | "video" | "text" | "mixed" = "text";
    let mediaPath: string | null = null;
    let thumbnailPath: string | null = null;

    if (mediaFile && mediaFile.size > 0) {
      if (mediaFile.type.startsWith("video/")) {
        contentType = "video";
      } else if (mediaFile.type.startsWith("image/")) {
        contentType = "image";
      } else {
        contentType = "mixed";
      }

      const ext = getExt(mediaFile);
      mediaPath = `${creatorId}/${Date.now()}-media.${ext}`;

      const { error: mediaError } = await supabase.storage
        .from("private_media")
        .upload(mediaPath, mediaFile, {
          upsert: false,
          contentType: mediaFile.type,
        });

      if (mediaError) {
        toast.error(`Error subiendo media: ${mediaError.message}`);
        setLoading(false);
        return;
      }
    }

    if (thumbFile && thumbFile.size > 0) {
      const thumbExt = getExt(thumbFile);
      thumbnailPath = `${creatorId}/${Date.now()}-thumb.${thumbExt}`;

      const { error: thumbError } = await supabase.storage
        .from("private_media")
        .upload(thumbnailPath, thumbFile, {
          upsert: false,
          contentType: thumbFile.type,
        });

      if (thumbError) {
        toast.error(`Error subiendo thumbnail: ${thumbError.message}`);
        setLoading(false);
        return;
      }
    }

    const { error } = await supabase.from("posts").insert({
      creator_id: creatorId,
      title,
      description,
      content_type: contentType,
      visibility,
      price: priceValue ? Number(priceValue) : null,
      teaser_duration: teaserValue ? Number(teaserValue) : null,
      media_path: mediaPath,
      thumbnail_path: thumbnailPath,
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    toast.success("Publicación creada correctamente.");
    setLoading(false);
  };

  return (
    <Card className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-3xl">Nueva publicación</h1>
      <form action={submit} className="space-y-3">
        <Input name="title" placeholder="Título" required />
        <Textarea name="description" placeholder="Texto de la publicación" rows={4} />

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-[var(--rose-200)] bg-white p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-soft)]">Archivo principal</p>
            <Input name="media" type="file" accept="image/*,video/*" />
          </div>
          <div className="space-y-2 rounded-2xl border border-[var(--rose-200)] bg-white p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-soft)]">Miniatura (opcional)</p>
            <Input name="thumbnail" type="file" accept="image/*" />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <select
            name="visibility"
            className="h-11 rounded-2xl border border-[var(--rose-200)] bg-white px-3"
            defaultValue="public"
          >
            <option value="public">Público</option>
            <option value="subscribers">Solo suscriptores</option>
            <option value="paid">Pago individual</option>
            <option value="teaser">Teaser</option>
          </select>

          <Input name="price" type="number" min={0} step={1000} placeholder="Precio (si aplica)" />
        </div>

        <Input
          name="teaser_duration"
          type="number"
          min={0}
          step={1}
          placeholder="Duración teaser en segundos (video)"
        />

        <Button type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Publicar"}
        </Button>
      </form>
    </Card>
  );
}
