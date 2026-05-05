"use client";

import { useEffect } from "react";

export function ProtectedMedia({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const prevent = (event: Event) => event.preventDefault();
    document.addEventListener("contextmenu", prevent);

    return () => {
      document.removeEventListener("contextmenu", prevent);
    };
  }, []);

  return (
    <div className="group relative" onDragStart={(event) => event.preventDefault()}>
      <div className="pointer-events-none absolute inset-0 z-20 rounded-3xl border border-white/40" />
      {children}
    </div>
  );
}
