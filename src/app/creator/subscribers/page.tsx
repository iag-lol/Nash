import { requireCreator } from "@/lib/domain/guards";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export default async function CreatorSubscribersPage() {
  await requireCreator();

  const { data } = await supabaseAdmin
    .from("subscriptions")
    .select("user_id, status, start_date, end_date, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Suscriptores</h1>
      <div className="space-y-3">
        {(data ?? []).map((subscription) => (
          <Card key={`${subscription.user_id}-${subscription.created_at}`} className="space-y-1 text-sm">
            <p className="font-semibold">Usuario: {subscription.user_id}</p>
            <p className="capitalize text-[var(--text-soft)]">Estado: {subscription.status}</p>
            <p className="text-xs text-[var(--text-soft)]">
              Inicio: {subscription.start_date ? formatDate(subscription.start_date) : "-"}
            </p>
            <p className="text-xs text-[var(--text-soft)]">
              Fin: {subscription.end_date ? formatDate(subscription.end_date) : "-"}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
