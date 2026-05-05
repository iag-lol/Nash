import { requireUser } from "@/lib/domain/guards";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export default async function AccountSubscriptionPage() {
  const user = await requireUser();

  const { data } = await supabaseAdmin
    .from("subscriptions")
    .select("status, start_date, end_date, amount, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Suscripción</h1>
      <div className="space-y-3">
        {(data ?? []).map((subscription) => (
          <Card key={subscription.created_at} className="space-y-1">
            <p className="text-sm font-semibold capitalize">Estado: {subscription.status}</p>
            <p className="text-xs text-[var(--text-soft)]">
              Inicio: {subscription.start_date ? formatDate(subscription.start_date) : "-"}
            </p>
            <p className="text-xs text-[var(--text-soft)]">
              Término: {subscription.end_date ? formatDate(subscription.end_date) : "-"}
            </p>
          </Card>
        ))}
        {!data?.length ? <Card>No hay suscripciones registradas todavía.</Card> : null}
      </div>
    </div>
  );
}
