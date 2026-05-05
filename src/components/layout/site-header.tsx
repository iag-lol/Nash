import Link from "next/link";
import { Crown, Gem, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { getSessionContext } from "@/lib/domain/access";
import { Button } from "@/components/ui/button";

async function signOut() {
  "use server";

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function SiteHeader() {
  const { user, role } = await getSessionContext();
  const canAccessAdmin = role === "admin" || role === "creator";

  return (
    <header className="sticky top-0 z-50 border-b border-white/70 bg-white/72 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="inline-flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[linear-gradient(140deg,#cf5f88,#e5bd93)] text-white shadow-[0_10px_20px_-12px_rgba(130,69,93,.8)]">
            <Gem className="h-4 w-4" />
          </span>
          <div>
            <p className="font-serif text-[1.1rem] leading-none text-[var(--text-strong)]">Maison Privée</p>
            <p className="text-[10px] uppercase tracking-[0.23em] text-[var(--text-soft)]">Exclusive Social Club</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/profile" className="nav-link">
            Perfil
          </Link>
          <Link href="/feed" className="nav-link">
            Feed
          </Link>
          <Link href="/subscribe" className="nav-link">
            Planes
          </Link>

          {canAccessAdmin ? (
            <Link href="/creator/dashboard" className="nav-link inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          ) : null}

          {user ? (
            <>
              <Link href="/account">
                <Button variant="outline" size="sm">
                  <UserRound className="h-4 w-4" />
                  Cuenta
                </Button>
              </Link>
              <form action={signOut}>
                <Button variant="ghost" size="sm" type="submit">
                  <LogOut className="h-4 w-4" />
                  Salir
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Entrar
                </Button>
              </Link>
              <Link href="/subscribe">
                <Button size="sm">
                  <Crown className="h-4 w-4" />
                  Suscribirme
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
