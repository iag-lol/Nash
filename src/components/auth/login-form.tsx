"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/browser";
import { getSupabaseConfigIssue } from "@/lib/supabase/client-config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

function getOAuthRedirect(nextPath: string) {
  const origin = window.location.origin;
  return `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
}

export function LoginForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/feed";
  const configIssue = getSupabaseConfigIssue();

  const signInWithPassword = async (formData: FormData) => {
    if (configIssue) {
      toast.error(configIssue);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    router.push(nextPath);
    router.refresh();
    setLoading(false);
  };

  const signInWithGoogle = async () => {
    if (configIssue) {
      toast.error(configIssue);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: getOAuthRedirect(nextPath),
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (error) {
      toast.error(
        `Google login falló: ${error.message}. Revisa Google Auth y Redirect URL en Supabase.`,
      );
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto w-full max-w-md space-y-4 p-6">
      <div>
        <h1 className="text-3xl">Iniciar sesión</h1>
      </div>
      {configIssue ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {configIssue}
        </div>
      ) : null}

      <form action={signInWithPassword} className="space-y-3">
        <Input name="email" type="email" placeholder="Correo" required />
        <Input name="password" type="password" placeholder="Contraseña" required />
        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Entrar
        </Button>
      </form>

      <Button variant="outline" className="w-full" onClick={signInWithGoogle} disabled={loading}>
        Continuar con Google
      </Button>

      <div className="flex justify-between text-sm text-[var(--text-soft)]">
        <Link href="/forgot-password" className="hover:text-[var(--pink-600)]">
          Recuperar clave
        </Link>
        <Link href="/register" className="hover:text-[var(--pink-600)]">
          Crear cuenta
        </Link>
      </div>
    </Card>
  );
}
