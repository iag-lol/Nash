import Link from "next/link";
import { Check, Crown, LockKeyhole, Sparkles, Video } from "lucide-react";
import type { ComponentType } from "react";
import { getCreatorProfile } from "@/lib/domain/creator";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { currencyCLP } from "@/lib/utils";

const perks = [
  "Feed premium sin blur",
  "Videos completos y extras",
  "Contenido privado semanal",
  "Descuentos en compras individuales",
  "Acceso prioritario a lanzamientos",
];

export default async function SubscribePage() {
  const creator = await getCreatorProfile();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-[2rem] border border-white/70 bg-white/88 p-6 shadow-[0_26px_48px_-34px_rgba(137,80,104,.5)] md:p-8">
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-soft)]">Plan mensual</p>
        <h1 className="mt-2 text-4xl text-[var(--text-strong)]">Suscripción Premium</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--text-soft)]">
          Todas las secciones privadas se activan cuando Flow confirma el pago. El acceso dura 30 días
          desde la validación backend.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-[1.35fr_1fr]">
        <Card className="space-y-3">
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-soft)]">Incluye</p>
          <div className="grid gap-2 md:grid-cols-2">
            {perks.map((perk) => (
              <div key={perk} className="inline-flex items-center gap-2 rounded-2xl bg-[var(--rose-100)] px-3 py-2 text-sm">
                <Check className="h-4 w-4 text-[var(--pink-600)]" />
                {perk}
              </div>
            ))}
          </div>

          <div className="grid gap-2 md:grid-cols-3">
            <Mini icon={Video} label="Videos" value="Full" />
            <Mini icon={LockKeyhole} label="Acceso" value="Privado" />
            <Mini icon={Sparkles} label="Experiencia" value="Premium" />
          </div>
        </Card>

        <Card className="space-y-4 border-[var(--rose-200)] bg-[linear-gradient(130deg,#fff8fb,#fff2ea)]">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-soft)]">Membresía</p>
          <p className="text-4xl font-semibold text-[var(--text-strong)]">
            {currencyCLP(creator.subscription_price)}
            <span className="text-base font-medium text-[var(--text-soft)]"> / mes</span>
          </p>
          <p className="text-sm text-[var(--text-soft)]">
            Renovación manual o mensual según confirmación de pago en Flow.
          </p>

          <Link href="/checkout?type=subscription" className="block">
            <Button className="w-full" size="lg">
              <Crown className="h-4 w-4" />
              Activar suscripción
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}

function Mini({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-[var(--beige-100)] p-3">
      <p className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.12em] text-[var(--text-soft)]">
        <Icon className="h-3.5 w-3.5 text-[var(--pink-600)]" />
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold text-[var(--text-strong)]">{value}</p>
    </div>
  );
}
