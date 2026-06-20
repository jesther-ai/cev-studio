import { Hero } from "@/components/hero";
import { Services } from "@/components/services";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Studio } from "@/components/studio";

export default function HomePage() {
  return (
    <div id="top">
      {/* Skip link for keyboard users — jumps straight to the hero form. */}
      <a
        href="#start"
        className="focus:bg-lime focus:text-bg sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to contact form
      </a>

      <SiteHeader />
      <main>
        <Hero />
        <Services />
        <Studio />
      </main>
      <SiteFooter />
    </div>
  );
}
