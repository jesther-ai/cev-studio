import Image from "next/image";

import { site } from "@/content/site";
import { cn } from "@/lib/utils";

/**
 * The cev.studio wordmark — a transparent PNG that carries the brand's lime, so
 * it reads on the dark surfaces without a plate. Sized by height (`h-*`); width
 * follows the intrinsic aspect ratio. Pass `priority` when it's above the fold.
 */
export function Logo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/cev-studio-logo.png"
      alt={site.name}
      width={1323}
      height={207}
      priority={priority}
      className={cn("h-7 w-auto select-none", className)}
    />
  );
}
