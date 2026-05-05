import { requireUser } from "@/lib/domain/guards";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/card";
import { currencyCLP, formatDate } from "@/lib/utils";

export default async function AccountPurchasesPage() {
  const user = await requireUser();

  const { data } = await supabaseAdmin
    .from("purchases")
    .select("status, amount, access_expires_at, created_at, post_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Compras individuales</h1>
      <div className="space-y-3">
        {(data ?? []).map((purchase) => (
          <Card key={purchase.created_at} className="space-y-1">
            <p className="text-sm font-semibold">Post: {purchase.post_id}</p>
            <p className="text-xs capitalize text-[var(--text-soft)]">Estado: {purchase.status}</p>
            <p className="text-xs text-[var(--text-soft)]">Monto: {currencyCLP(purchase.amount)}</p>
            <p className="text-xs text-[var(--text-soft)]">
              Fecha: {formatDate(purchase.created_at)}
            </p>
            <p className="text-xs text-[var(--text-soft)]">
              Expira: {purchase.access_expires_at ? formatDate(purchase.access_expires_at) : "Sin vencimiento"}
            </p>
          </Card>
        ))}
        {!data?.length ? <Card>No hay compras registradas todavía.</Card> : null}
      </div>
    </div>
  );
}
