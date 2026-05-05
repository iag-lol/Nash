"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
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

export function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const configIssue = getSupabaseConfigIssue();

  const signUp = async (formData: FormData) => {
    if (configIssue) {
      toast.error(configIssue);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const fullName = String(formData.get("fullName") ?? "");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    toast.success("Cuenta creada. Revisa tu correo para confirmar.");
    router.push("/login");
    setLoading(false);
  };

  const signUpWithGoogle = async () => {
    if (configIssue) {
      toast.error(configIssue);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: getOAuthRedirect("/feed"),
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (error) {
      toast.error(
        `Google registro falló: ${error.message}. Revisa Google Auth y Redirect URL en Supabase.`,
      );
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto w-full max-w-md space-y-4 p-6">
      <div>
        <h1 className="text-3xl">Crear cuenta</h1>
      </div>
      {configIssue ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {configIssue}
        </div>
      ) : null}

      <form action={signUp} className="space-y-3">
        <Input name="fullName" placeholder="Nombre completo" required />
        <Input name="email" type="email" placeholder="Correo" required />
        <Input
          name="password"
          type="password"
          placeholder="Contraseña (mínimo 8 caracteres)"
          minLength={8}
          required
        />
        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Crear cuenta
        </Button>
      </form>

      <Button variant="outline" className="w-full" onClick={signUpWithGoogle} disabled={loading}>
        Registrarme con Google
      </Button>

      <p className="text-sm text-[var(--text-soft)]">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-semibold text-[var(--pink-600)]">
          Iniciar sesión
        </Link>
      </p>
    </Card>
  );
}
