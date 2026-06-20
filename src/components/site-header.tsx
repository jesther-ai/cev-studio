import { site } from "@/content/site";
import { Logo } from "@/components/logo";

export function SiteHeader() {
  return (
    <header className="border-border/60 bg-bg/80 supports-[backdrop-filter]:bg-bg/60 sticky top-0 z-50 border-b backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a
          href="#top"
          className="focus-visible:outline-lime rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
          aria-label={`${site.name} — back to top`}
        >
          <Logo priority />
        </a>

        <nav className="flex items-center gap-1 sm:gap-2">
          <ul className="hidden items-center gap-1 sm:flex">
            {site.nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-muted hover:text-fg focus-visible:outline-lime rounded-full px-3 py-2 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={site.navCta.href}
            className="border-lime/40 text-lime hover:border-lime hover:bg-lime/10 focus-visible:outline-lime rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {site.navCta.label}
          </a>
        </nav>
      </div>
    </header>
  );
}
