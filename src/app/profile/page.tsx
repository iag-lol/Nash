import { getSessionUser, hasActiveSubscription } from "@/lib/domain/access";
import { getCreatorProfile, getPublicStats } from "@/lib/domain/creator";
import { listFeedPosts } from "@/lib/domain/posts";
import { CreatorHero } from "@/components/creator/creator-hero";
import { PresentationSection } from "@/components/creator/presentation-section";
import { PrivateSections } from "@/components/creator/private-sections";
import { PostCard } from "@/components/feed/post-card";
import { Card } from "@/components/ui/card";

export default async function ProfilePage() {
  const user = await getSessionUser();

  const [creator, stats, posts, unlocked] = await Promise.all([
    getCreatorProfile(),
    getPublicStats(),
    listFeedPosts(user?.id ?? null),
    user ? hasActiveSubscription(user.id) : Promise.resolve(false),
  ]);

  if (!creator) {
    return (
      <Card className="space-y-2">
        <h1 className="text-3xl">Perfil de creadora no configurado</h1>
        <p className="text-sm text-[var(--text-soft)]">
          Completa `creator_profile` en Supabase para activar esta página.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <CreatorHero creator={creator} subtitle={creator.bio} showMetrics={stats} />

      <PresentationSection presentation={creator.presentation} />

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl">Publicaciones destacadas</h2>
          <p className="text-sm text-[var(--text-soft)]">
            Vista editorial del contenido más reciente.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {posts.slice(0, 6).map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
        {!posts.length ? (
          <Card className="text-sm text-[var(--text-soft)]">No hay publicaciones activas en Supabase.</Card>
        ) : null}
      </section>

      <PrivateSections unlocked={unlocked} />
    </div>
  );
}
