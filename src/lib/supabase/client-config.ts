import { publicEnv } from "@/lib/env";

export function getSupabaseConfigIssue() {
  const url = publicEnv.NEXT_PUBLIC_SUPABASE_URL;
  const anon = publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anon) {
    return "Falta configurar Supabase en variables de entorno.";
  }

  if (url.includes("example.supabase.co")) {
    return "Configura tu URL real de Supabase (no example.supabase.co).";
  }

  if (anon === "anon" || anon.length < 20) {
    return "Configura tu clave pública real de Supabase.";
  }

  return null;
}
