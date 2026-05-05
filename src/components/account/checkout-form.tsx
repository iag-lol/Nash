"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

const typeLabels = {
  subscription: "Suscripción mensual",
  purchase: "Compra de publicación",
  donation: "Donación",
} as const;

const helpText = {
  subscription: "Activa tu suscripción mensual.",
  purchase: "Desbloquea una publicación específica después del pago confirmado.",
  donation: "Apoya a la creadora con un aporte directo.",
} as const;

export function CheckoutForm() {
  const search = useSearchParams();
  const [loading, setLoading] = useState(false);
  const type = (search.get("type") ?? "subscription") as "subscription" | "purchase" | "donation";
  const postId = search.get("postId") ?? "";

  const title = useMemo(() => typeLabels[type] ?? typeLabels.subscription, [type]);
  const subtitle = useMemo(() => helpText[type] ?? helpText.subscription, [type]);

  const onSubmit = async (formData: FormData) => {
    setLoading(true);

    const amount = Number(formData.get("amount") || 0);
    const message = String(formData.get("message") ?? "");

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, postId: postId || undefined, amount, message }),
    });

    const payload = (await response.json()) as { redirectUrl?: string; error?: string };

    if (!response.ok || !payload.redirectUrl) {
      toast.error(payload.error ?? "No fue posible iniciar el pago.");
      setLoading(false);
      return;
    }

    window.location.href = payload.redirectUrl;
  };

  return (
    <Card className="mx-auto w-full max-w-2xl space-y-6 p-6 md:p-7">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-soft)]">Checkout seguro</p>
        <h1 className="text-3xl text-[var(--text-strong)]">{title}</h1>
        <p className="text-sm text-[var(--text-soft)]">{subtitle}</p>
      </div>

      <form action={onSubmit} className="space-y-3">
        {type === "donation" ? (
          <Input name="amount" type="number" min={1000} step={1000} placeholder="Monto CLP (mínimo 1000)" required />
        ) : (
          <Input
            name="amount"
            type="number"
            min={0}
            step={1000}
            placeholder="Monto opcional (si deseas sobrescribir el precio)"
          />
        )}

        <Textarea
          name="message"
          placeholder="Mensaje opcional para la creadora"
          rows={4}
        />

        <Button className="w-full" type="submit" size="lg" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Continuar
        </Button>
      </form>
    </Card>
  );
}
