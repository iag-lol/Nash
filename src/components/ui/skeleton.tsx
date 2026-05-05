import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl bg-[linear-gradient(100deg,#f7e8ed_20%,#fdf6f8_40%,#f7e8ed_60%)] bg-[length:200%_100%]",
        className,
      )}
    />
  );
}
