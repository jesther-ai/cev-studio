import { Boxes, Code2, Palette, Smartphone, type LucideIcon } from "lucide-react";

import { site, type Service } from "@/content/site";

const ICONS: Record<Service["key"], LucideIcon> = {
  web: Code2,
  mobile: Smartphone,
  brand: Palette,
  "3d": Boxes,
};

export function Services() {
  const { services } = site;

  return (
    <section id="services" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <header className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-olive">
            {services.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
            {services.heading}
          </h2>
          <p className="mt-4 text-muted">{services.subcopy}</p>
        </header>

        {/* Hairline grid: cells sit on the border colour with a 1px gap. */}
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
          {services.items.map((service, index) => {
            const Icon = ICONS[service.key];
            return (
              <article
                key={service.key}
                className="group flex flex-col gap-4 bg-bg p-7 transition-colors duration-200 hover:bg-surface sm:p-9"
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className="size-6 text-olive transition-colors duration-200 group-hover:text-lime"
                    aria-hidden="true"
                  />
                  <span className="font-display text-sm tabular-nums text-olive-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-fg">
                    {service.name}
                  </h3>
                  <p className="mt-1 text-xs uppercase tracking-wider text-olive">
                    {service.oneLiner}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-muted">
                  {service.blurb}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
