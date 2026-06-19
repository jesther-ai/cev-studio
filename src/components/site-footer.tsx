import { site } from "@/content/site";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo className="text-base" />
          <span className="hidden text-sm text-olive-muted sm:inline">
            — {site.footer.tagline}
          </span>
        </div>
        <p className="text-sm text-muted">{site.footer.note}</p>
        <p className="text-sm text-olive-muted">{site.footer.copyright}</p>
      </div>
    </footer>
  );
}
