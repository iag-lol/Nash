import Link from "next/link";
import { Lock, Unlock, Video, Image as ImageIcon, Gift, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const sections = [
  {
    title: "Galería privada",
    detail: "Fotos HD sin blur y acceso completo al archivo premium.",
    icon: ImageIcon,
  },
  {
    title: "Videos completos",
    detail: "Sin límite teaser, con escenas extendidas y extras.",
    icon: Video,
  },
  {
    title: "Drops exclusivos",
    detail: "Contenido especial limitado para la comunidad paga.",
    icon: Gift,
  },
  {
    title: "Compras individuales",
    detail: "Desbloqueo por publicación con acceso inmediato.",
    icon: ShoppingBag,
  },
] as const;

export function PrivateSections({ unlocked }: { unlocked: boolean }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl">Secciones privadas</h2>
        <p className="text-sm text-[var(--text-soft)]">Activas solo con suscripción.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <Card
              key={section.title}
              className={`relative overflow-hidden ${
                unlocked ? "bg-white/92" : "bg-white/70"
              }`}
            >
              {!unlocked ? (
                <div className="absolute inset-0 z-10 grid place-items-center bg-white/42 backdrop-blur-[3px]">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-[var(--pink-600)]">
                    <Lock className="h-3.5 w-3.5" />
                    Bloqueado
                  </span>
                </div>
              ) : null}

              <div className="space-y-2">
                <p className="inline-flex items-center gap-2 text-[var(--text-strong)]">
                  <Icon className="h-4 w-4 text-[var(--pink-600)]" />
                  <span className="font-semibold">{section.title}</span>
                </p>
                <p className="text-sm text-[var(--text-soft)]">{section.detail}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="border-[var(--rose-200)] bg-[linear-gradient(130deg,#fff8fb,#fff5ed)]">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--pink-600)]">
              {unlocked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              {unlocked ? "Suscripción activa" : "Acceso bloqueado"}
            </p>
            <h3 className="mt-1 text-2xl text-[var(--text-strong)]">
              {unlocked
                ? "Todo tu contenido premium está activo"
                : "Activa tu pago para desbloquear"}
            </h3>
          </div>

          {!unlocked ? (
            <Link href="/subscribe">
              <Button size="lg">Desbloquear ahora</Button>
            </Link>
          ) : (
            <Link href="/feed">
              <Button variant="gold" size="lg">
                Ir al feed completo
              </Button>
            </Link>
          )}
        </div>
      </Card>
    </section>
  );
}
