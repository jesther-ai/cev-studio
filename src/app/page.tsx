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
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-bg"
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
