import { SiteHeader } from "@/components/layout/site-header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { getSessionContext } from "@/lib/domain/access";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const { role } = await getSessionContext();
  const canAccessAdmin = role === "admin" || role === "creator";

  return (
    <div className="relative min-h-screen">
      <div className="page-glow" />
      <SiteHeader />
      <main className="fade-rise mx-auto w-full max-w-6xl px-4 pb-28 pt-8 md:px-6 md:pb-10">
        {children}
      </main>
      <MobileNav canAccessAdmin={canAccessAdmin} />
    </div>
  );
}
