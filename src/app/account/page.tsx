import Link from "next/link";
import { CreditCard, Receipt, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/domain/guards";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/card";

export default async function AccountPage() {
  const user = await requireUser();

  const [{ count: payments }, { count: purchases }, { count: donations }] = await Promise.all([
    supabaseAdmin.from("payments").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabaseAdmin.from("purchases").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabaseAdmin.from("donations").select("id", { count: "exact", head: true }).eq("user_id", user.id),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl">Mi cuenta</h1>
        <p className="text-sm text-[var(--text-soft)]">Gestiona suscripciones, compras y pagos.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-1">
          <CreditCard className="h-5 w-5 text-[var(--pink-600)]" />
          <p className="text-sm text-[var(--text-soft)]">Pagos registrados</p>
          <p className="text-2xl font-semibold">{payments ?? 0}</p>
        </Card>
        <Card className="space-y-1">
          <Receipt className="h-5 w-5 text-[var(--pink-600)]" />
          <p className="text-sm text-[var(--text-soft)]">Compras individuales</p>
          <p className="text-2xl font-semibold">{purchases ?? 0}</p>
        </Card>
        <Card className="space-y-1">
          <ShieldCheck className="h-5 w-5 text-[var(--pink-600)]" />
          <p className="text-sm text-[var(--text-soft)]">Donaciones</p>
          <p className="text-2xl font-semibold">{donations ?? 0}</p>
        </Card>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Link className="rounded-2xl border border-[var(--rose-200)] bg-white p-4" href="/account/subscription">
          Ver estado de suscripción
        </Link>
        <Link className="rounded-2xl border border-[var(--rose-200)] bg-white p-4" href="/account/purchases">
          Ver compras individuales
        </Link>
      </div>
    </div>
  );
}
