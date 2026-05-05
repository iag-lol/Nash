"use client";

import { useEffect, useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { isAbsoluteUrl, isUuid } from "@/lib/domain/media";

type PostMediaStageProps = {
  postId: string;
  contentType: "image" | "video" | "text" | "mixed";
  mediaPath: string | null;
  isLocked: boolean;
};

export function PostMediaStage({ postId, contentType, mediaPath, isLocked }: PostMediaStageProps) {
  const [loading, setLoading] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      if (isLocked || !mediaPath) {
        return;
      }

      setMediaError(null);

      if (!isUuid(postId) && isAbsoluteUrl(mediaPath)) {
        setSignedUrl(mediaPath);
        return;
      }

      setLoading(true);
      const response = await fetch("/api/media/signed-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, expiresIn: 300 }),
      });

      const payload = (await response.json()) as { signedUrl?: string };
      if (response.ok && payload.signedUrl) {
        setSignedUrl(payload.signedUrl);
      } else if (isAbsoluteUrl(mediaPath)) {
        setSignedUrl(mediaPath);
      } else {
        setMediaError("No se pudo cargar la media.");
      }
      setLoading(false);
    };

    void run();
  }, [isLocked, mediaPath, postId]);

  if (isLocked) {
    return (
      <div className="relative aspect-[16/10] rounded-3xl bg-[radial-gradient(circle_at_12%_22%,rgba(255,255,255,.58),transparent_35%),linear-gradient(150deg,#f8d0e0,#f1b9ce_52%,#f3d9c4)]">
        <div className="absolute inset-0 grid place-items-center rounded-3xl bg-black/55 backdrop-blur-[12px]">
          <div className="mx-4 rounded-2xl border border-white/55 bg-white/88 p-4 text-center">
            <Lock className="mx-auto mb-2 h-4 w-4 text-[var(--pink-600)]" />
            <p className="text-sm font-semibold">Contenido exclusivo bloqueado</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="grid aspect-[16/10] place-items-center rounded-3xl bg-black text-white">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!signedUrl || mediaError) {
    return (
      <div className="grid aspect-[16/10] place-items-center rounded-3xl bg-[linear-gradient(150deg,#f8d0e0,#f1b9ce_52%,#f3d9c4)] px-4 text-center text-sm text-[var(--text-soft)]">
        {mediaError ?? "Sin media publicada todavía."}
      </div>
    );
  }

  if (contentType === "video") {
    return (
      <video
        src={signedUrl}
        controls
        playsInline
        preload="metadata"
        controlsList="nodownload noplaybackrate"
        className="aspect-[16/10] w-full rounded-3xl bg-black object-contain"
        onError={() => setMediaError("No se pudo reproducir el video.")}
      />
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={signedUrl}
      alt="contenido"
      className="aspect-[16/10] w-full rounded-3xl bg-black object-contain"
      draggable={false}
      onError={() => setMediaError("No se pudo cargar la imagen.")}
    />
  );
}
