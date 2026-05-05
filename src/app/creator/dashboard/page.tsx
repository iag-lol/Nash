import Link from "next/link";
import { requireCreator } from "@/lib/domain/guards";
import { CreatorSummary } from "@/components/creator/creator-summary";
import { Card } from "@/components/ui/card";

export default async function CreatorDashboardPage() {
  await requireCreator();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl">Dashboard de creadora</h1>
        <p className="text-sm text-[var(--text-soft)]">Control de contenidos, pagos y comunidad.</p>
      </div>

      <CreatorSummary />

      <div className="grid gap-3 md:grid-cols-2">
        <Link href="/creator/posts" className="rounded-2xl border border-[var(--rose-200)] bg-white p-4">
          Gestionar publicaciones
        </Link>
        <Link href="/creator/payments" className="rounded-2xl border border-[var(--rose-200)] bg-white p-4">
          Revisar pagos
        </Link>
        <Link href="/creator/subscribers" className="rounded-2xl border border-[var(--rose-200)] bg-white p-4">
          Revisar suscriptores
        </Link>
        <Link href="/creator/settings" className="rounded-2xl border border-[var(--rose-200)] bg-white p-4">
          Configuración de perfil
        </Link>
      </div>

      <Card className="text-xs text-[var(--text-soft)]">
        Nota técnica: ninguna web puede impedir 100% capturas de pantalla en navegador. La protección
        real está en RLS, acceso backend y signed URLs temporales.
      </Card>
    </div>
  );
}
