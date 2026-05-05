import { SlidersHorizontal } from "lucide-react";
import { getSessionUser, hasActiveSubscription } from "@/lib/domain/access";
import { listFeedPosts } from "@/lib/domain/posts";
import { FilterableFeed } from "@/components/feed/filterable-feed";
import { Card } from "@/components/ui/card";

export default async function FeedPage() {
  const user = await getSessionUser();
  const [posts, unlocked] = await Promise.all([
    listFeedPosts(user?.id ?? null),
    user ? hasActiveSubscription(user.id) : Promise.resolve(false),
  ]);

  return (
    <div className="space-y-5">
      <section className="rounded-[2rem] border border-white/70 bg-white/88 p-5 shadow-[0_24px_48px_-34px_rgba(141,80,105,.5)] md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl">Feed privado</h1>
            <p className="mt-1 text-sm text-[var(--text-soft)]">
              Publicaciones premium, videos, teaser y compras individuales.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--rose-200)] bg-[var(--rose-100)] px-4 py-2 text-xs font-semibold text-[var(--pink-600)]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {unlocked ? "Secciones premium activas" : "Modo preview (sin pago activo)"}
          </div>
        </div>
      </section>

      <FilterableFeed posts={posts} />
      {!posts.length ? (
        <Card className="text-sm text-[var(--text-soft)]">
          Aún no hay publicaciones cargadas en Supabase.
        </Card>
      ) : null}

      <Card className="border-[var(--rose-200)] bg-[linear-gradient(130deg,#fff8fb,#fff3ea)] text-sm text-[var(--text-soft)]">
        El acceso real se valida en backend con suscripción activa o compra por publicación. Si no hay pago
        confirmado, el contenido permanece bloqueado.
      </Card>
    </div>
  );
}
