import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function PaymentErrorPage() {
  return (
    <Card className="mx-auto max-w-xl space-y-4 text-center">
      <AlertCircle className="mx-auto h-12 w-12 text-amber-500" />
      <h1 className="text-3xl">Pago no completado</h1>
      <p className="text-sm text-[var(--text-soft)]">
        No se confirmó la transacción. Puedes intentar nuevamente cuando quieras.
      </p>
      <div className="flex justify-center gap-2">
        <Link href="/checkout">
          <Button>Reintentar</Button>
        </Link>
        <Link href="/feed">
          <Button variant="outline">Ir al feed</Button>
        </Link>
      </div>
    </Card>
  );
}
