import { Gem, LockKeyhole, Video } from "lucide-react";
import type { ComponentType } from "react";
import { Card } from "@/components/ui/card";

export function PresentationSection({
  presentation,
}: {
  presentation: string | null;
}) {
  return (
    <section className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
      <Card className="space-y-3">
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-soft)]">Presentación</p>
        <h2 className="text-2xl text-[var(--text-strong)]">Bienvenida al espacio privado</h2>
        <p className="text-[15px] leading-8 text-[var(--text-soft)]">
          {presentation ??
            "Este es un espacio íntimo para compartir contenido exclusivo, cercano y cuidadosamente curado para la comunidad premium."}
        </p>
      </Card>

      <Card className="space-y-3">
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-soft)]">Beneficios</p>
        <div className="space-y-3">
          <Item icon={Gem} text="Sesiones privadas y contenido editorial de alta calidad" />
          <Item icon={Video} text="Videos completos y material extendido para suscriptoras" />
          <Item icon={LockKeyhole} text="Acceso protegido por suscripción y compras verificadas" />
        </div>
      </Card>
    </section>
  );
}

function Item({
  icon: Icon,
  text,
}: {
  icon: ComponentType<{ className?: string }>;
  text: string;
}) {
  return (
    <div className="inline-flex items-start gap-2 rounded-2xl bg-[var(--rose-100)] px-3 py-2 text-sm text-[var(--text-strong)]">
      <Icon className="mt-[2px] h-4 w-4 text-[var(--pink-600)]" />
      {text}
    </div>
  );
}
