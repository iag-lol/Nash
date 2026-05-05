import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
  {
    variants: {
      variant: {
        default:
          "bg-[linear-gradient(135deg,var(--pink-500),var(--pink-400))] text-white shadow-[0_10px_30px_-12px_rgba(199,79,123,0.7)] hover:brightness-105",
        ghost:
          "bg-transparent text-[var(--text-strong)] hover:bg-[var(--rose-100)] hover:text-[var(--pink-600)]",
        outline:
          "border border-[var(--rose-200)] bg-white text-[var(--text-strong)] hover:border-[var(--pink-400)]",
        gold:
          "bg-[linear-gradient(130deg,var(--gold-400),var(--gold-300))] text-[#593d23] shadow-[0_10px_30px_-12px_rgba(215,168,126,0.9)] hover:brightness-105",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button className={cn(buttonVariants({ variant, size, className }))} {...props} />
  );
}
