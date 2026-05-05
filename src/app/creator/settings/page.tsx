import { requireCreator } from "@/lib/domain/guards";
import { getCreatorProfile } from "@/lib/domain/creator";
import { Card } from "@/components/ui/card";

export default async function CreatorSettingsPage() {
  await requireCreator();
  const creator = await getCreatorProfile();

  return (
    <Card className="space-y-3">
      <h1 className="text-3xl">Configuración de creadora</h1>
      <p className="text-sm text-[var(--text-soft)]">
        Edita portada, avatar, biografía, links y precios directamente en la tabla `creator_profile` o
        extendiendo este módulo con formularios conectados a Supabase.
      </p>
      <div className="rounded-2xl bg-[var(--rose-100)] p-4 text-sm">
        <p>Display name: {creator.display_name}</p>
        <p>Username: {creator.username}</p>
        <p>Precio mensual: {creator.subscription_price}</p>
      </div>
    </Card>
  );
}
