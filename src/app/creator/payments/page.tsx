import { requireCreator } from "@/lib/domain/guards";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/card";
import { currencyCLP, formatDate } from "@/lib/utils";

export default async function CreatorPaymentsPage() {
  await requireCreator();

  const { data } = await supabaseAdmin
    .from("payments")
    .select("id, payment_type, status, amount, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Pagos</h1>
      <div className="space-y-3">
        {(data ?? []).map((payment) => (
          <Card key={payment.id} className="grid gap-1 text-sm md:grid-cols-5">
            <p className="font-semibold">{payment.payment_type}</p>
            <p className="capitalize">{payment.status}</p>
            <p>{currencyCLP(payment.amount)}</p>
            <p className="text-[var(--text-soft)] md:col-span-2">{formatDate(payment.created_at)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
