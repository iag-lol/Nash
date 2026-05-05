import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function PaymentSuccessPage() {
  return (
    <Card className="mx-auto max-w-xl space-y-4 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
      <h1 className="text-3xl">Pago recibido</h1>
      <p className="text-sm text-[var(--text-soft)]">
        Estamos validando el resultado del pago desde webhook para activar tu acceso.
      </p>
      <div className="flex justify-center gap-2">
        <Link href="/account/subscription">
          <Button>Ver suscripción</Button>
        </Link>
        <Link href="/feed">
          <Button variant="outline">Volver al feed</Button>
        </Link>
      </div>
    </Card>
  );
}
