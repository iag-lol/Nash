import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { getCreatorProfile, getPublicStats } from "@/lib/domain/creator";
import { listFeedPosts } from "@/lib/domain/posts";
import { CreatorHero } from "@/components/creator/creator-hero";
import { PresentationSection } from "@/components/creator/presentation-section";
import { Card } from "@/components/ui/card";

export default async function Home() {
  const [creator, stats, posts] = await Promise.all([
    getCreatorProfile(),
    getPublicStats(),
    listFeedPosts(null),
  ]);

  const teasers = posts.slice(0, 4);

  if (!creator) {
    return (
      <Card className="space-y-2">
        <h1 className="text-3xl">Configura el perfil de creadora en Supabase</h1>
        <p className="text-sm text-[var(--text-soft)]">
          Falta registro en `creator_profile`. Ejecuta el seed demo o completa la tabla para iniciar.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <CreatorHero creator={creator} subtitle={creator.presentation} showMetrics={stats} />

      <PresentationSection presentation={creator.presentation} />

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl">Preview del contenido</h2>
            <p className="text-sm text-[var(--text-soft)]">
              Muestras públicas con acceso premium bloqueado.
            </p>
          </div>
          <Link href="/feed" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--pink-600)]">
            Ver feed completo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {teasers.map((post) => (
            <Card key={post.id} className="space-y-3 overflow-hidden p-0">
              <div className="relative aspect-[4/5] bg-[linear-gradient(155deg,#f8d2e2,#f3bfd2_55%,#f6ddc8)]">
                {post.is_locked ? (
                  <div className="absolute inset-0 grid place-items-center bg-black/35 backdrop-blur-[6px]">
                    <div className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-[var(--pink-600)]">
                      <Lock className="h-3.5 w-3.5" />
                      Premium
                    </div>
                  </div>
                ) : null}
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-[var(--text-strong)]">{post.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-soft)]">{post.description}</p>
              </div>
            </Card>
          ))}
        </div>
        {!teasers.length ? (
          <Card className="text-sm text-[var(--text-soft)]">No hay publicaciones activas en Supabase.</Card>
        ) : null}
      </section>

    </div>
  );
}
