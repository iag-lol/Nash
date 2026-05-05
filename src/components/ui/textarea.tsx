import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "w-full rounded-2xl border border-[var(--rose-200)] bg-white p-4 text-sm text-[var(--text-strong)] outline-none placeholder:text-[var(--text-soft)] focus:border-[var(--pink-400)] focus:ring-2 focus:ring-[var(--ring)]",
        className,
      )}
      {...props}
    />
  );
}
