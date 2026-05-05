import { cn } from "@/lib/utils";

const variants = {
  public: "bg-[#ecfff4] text-[#1f8a4b]",
  subscribers: "bg-[#fff3f7] text-[#c44b78]",
  paid: "bg-[#fff6ea] text-[#ab6c2d]",
  teaser: "bg-[#eff5ff] text-[#4d6eb4]",
};

export function VisibilityBadge({ visibility }: { visibility: keyof typeof variants }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize",
        variants[visibility],
      )}
    >
      {visibility}
    </span>
  );
}
