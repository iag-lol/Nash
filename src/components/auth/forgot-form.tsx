"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/browser";
import { getSupabaseConfigIssue } from "@/lib/supabase/client-config";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ForgotForm() {
  const [loading, setLoading] = useState(false);

  const sendReset = async (formData: FormData) => {
    const configIssue = getSupabaseConfigIssue();
    if (configIssue) {
      toast.error(configIssue);
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const email = String(formData.get("email") ?? "");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    toast.success("Correo de recuperación enviado.");
    setLoading(false);
  };

  return (
    <Card className="mx-auto w-full max-w-md space-y-5 p-6">
      <div>
        <h1 className="text-3xl">Recuperar contraseña</h1>
        <p className="text-sm text-[var(--text-soft)]">Te enviaremos un enlace seguro por correo.</p>
      </div>

      <form action={sendReset} className="space-y-3">
        <Input name="email" type="email" placeholder="Correo" required />
        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Enviar enlace
        </Button>
      </form>
    </Card>
  );
}
