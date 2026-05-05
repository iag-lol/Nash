import { supabaseAdmin } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/card";

export async function CreatorSummary() {
  const [posts, payments, subscribers, donations] = await Promise.all([
    supabaseAdmin.from("posts").select("id", { count: "exact", head: true }),
    supabaseAdmin
      .from("payments")
      .select("id", { count: "exact", head: true })
      .eq("status", "paid"),
    supabaseAdmin
      .from("subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabaseAdmin.from("donations").select("id", { count: "exact", head: true }),
  ]);

  const cards = [
    { label: "Publicaciones", value: posts.count ?? 0 },
    { label: "Pagos exitosos", value: payments.count ?? 0 },
    { label: "Suscriptores activos", value: subscribers.count ?? 0 },
    { label: "Donaciones", value: donations.count ?? 0 },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((item) => (
        <Card key={item.label} className="space-y-1">
          <p className="text-xs uppercase tracking-[0.15em] text-[var(--text-soft)]">{item.label}</p>
          <p className="text-3xl font-semibold text-[var(--text-strong)]">{item.value}</p>
        </Card>
      ))}
    </div>
  );
}
