"use client";

import { useMemo, useState } from "react";
import { Expand, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { isAbsoluteUrl, isUuid } from "@/lib/domain/media";
import { Button } from "@/components/ui/button";

type MediaViewerProps = {
  postId: string;
  contentType: "image" | "video" | "text" | "mixed";
  mediaPath: string | null;
  isLocked: boolean;
  checkoutHref?: string;
};

export function MediaViewerButton({
  postId,
  contentType,
  mediaPath,
  isLocked,
  checkoutHref,
}: MediaViewerProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const canUseRealMedia = Boolean(mediaPath && !isLocked);

  const openViewer = async () => {
    if (isLocked && checkoutHref) {
      window.location.href = checkoutHref;
      return;
    }

    setOpen(true);
    setMediaError(null);

    if (!canUseRealMedia || signedUrl) {
      return;
    }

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

    const payload = (await response.json()) as { signedUrl?: string; error?: string };

    if (!response.ok || !payload.signedUrl) {
      if (mediaPath && isAbsoluteUrl(mediaPath)) {
        setSignedUrl(mediaPath);
        setLoading(false);
        return;
      }

      setMediaError(payload.error ?? "No fue posible cargar el archivo.");
      toast.error(payload.error ?? "No fue posible cargar el archivo.");
      setLoading(false);
      return;
    }

    setSignedUrl(payload.signedUrl);
    setLoading(false);
  };

  const mediaMode = useMemo(() => {
    if (contentType === "video") return "video";
    return "image";
  }, [contentType]);

  return (
    <>
      <Button size="sm" className="min-w-[112px]" onClick={openViewer}>
        <Expand className="h-4 w-4" />
        Ver
      </Button>

      {open ? (
        <div className="fixed inset-0 z-[90] bg-black">
          <button
            className="absolute right-3 top-3 z-10 rounded-full bg-white/18 p-2 text-white hover:bg-white/28"
            onClick={() => setOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>

          <div className="h-screen w-screen overflow-hidden bg-black">
            {loading ? (
              <div className="grid h-full place-items-center text-white">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : mediaError ? (
              <Placeholder label={mediaError} />
            ) : mediaMode === "video" ? (
              signedUrl ? (
                <video
                  src={signedUrl}
                  controls
                  autoPlay
                  playsInline
                  muted
                  preload="metadata"
                  controlsList="nodownload noplaybackrate"
                  className="h-screen w-screen object-contain"
                  onError={() => setMediaError("No se pudo reproducir el video.")}
                />
              ) : (
                <Placeholder label="Video no disponible" />
              )
            ) : signedUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={signedUrl}
                alt="contenido"
                className="h-screen w-screen object-contain"
                draggable={false}
                onError={() => setMediaError("No se pudo cargar la imagen.")}
              />
            ) : (
              <Placeholder label="Imagen no disponible" />
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

function Placeholder({ label }: { label: string }) {
  return (
    <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_10%_20%,rgba(255,255,255,.08),transparent_35%),linear-gradient(145deg,#432531,#20171f)] px-6">
      <p className="rounded-full bg-white/10 px-4 py-2 text-center text-sm text-white/90">{label}</p>
    </div>
  );
}
