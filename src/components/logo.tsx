import { cn } from "@/lib/utils";

/** The cev.studio wordmark — the only place the brand spends lime besides the CTA. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-display text-lg font-semibold tracking-tight text-fg",
        className,
      )}
    >
      cev<span className="text-lime">.</span>studio
    </span>
  );
}
