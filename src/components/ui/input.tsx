import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-2xl border border-[var(--rose-200)] bg-white px-4 text-sm text-[var(--text-strong)] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] outline-none placeholder:text-[var(--text-soft)] focus:border-[var(--pink-400)] focus:ring-2 focus:ring-[var(--ring)]",
        className,
      )}
      {...props}
    />
  );
}
