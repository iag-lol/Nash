"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleUserRound, House, LayoutDashboard, Layers3, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

type MobileNavProps = {
  canAccessAdmin: boolean;
};

export function MobileNav({ canAccessAdmin }: MobileNavProps) {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Inicio", icon: House },
    { href: "/feed", label: "Feed", icon: Layers3 },
    { href: "/subscribe", label: "Planes", icon: Wallet },
    { href: "/account", label: "Cuenta", icon: CircleUserRound },
    ...(canAccessAdmin
      ? [{ href: "/creator/dashboard", label: "Admin", icon: LayoutDashboard }]
      : []),
  ];

  return (
    <nav className="fixed inset-x-0 bottom-3 z-40 mx-auto flex w-[min(94vw,560px)] items-center justify-between rounded-2xl border border-white/80 bg-white/95 px-3 py-2 shadow-[0_18px_34px_-18px_rgba(124,72,93,0.45)] backdrop-blur md:hidden">
      {links.map((link) => {
        const Icon = link.icon;
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex min-w-[60px] flex-col items-center gap-1 rounded-xl px-2 py-1 text-[10px] font-semibold",
              active
                ? "bg-[var(--rose-100)] text-[var(--pink-600)]"
                : "text-[var(--text-soft)]",
            )}
          >
            <Icon className="h-4 w-4" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
