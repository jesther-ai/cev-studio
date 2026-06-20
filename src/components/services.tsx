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
    <section id="services" className="border-border scroll-mt-20 border-t">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <header className="max-w-2xl">
          <p className="text-olive text-sm font-medium tracking-[0.18em] uppercase">
            {services.eyebrow}
          </p>
          <h2 className="font-display text-fg mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            {services.heading}
          </h2>
          <p className="text-muted mt-4">{services.subcopy}</p>
        </header>

        {/* Hairline grid: cells sit on the border colour with a 1px gap. */}
        <div className="border-border bg-border mt-12 grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2">
          {services.items.map((service, index) => {
            const Icon = ICONS[service.key];
            return (
              <article
                key={service.key}
                className="group bg-bg hover:bg-surface flex flex-col gap-4 p-7 transition-colors duration-200 sm:p-9"
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className="text-olive group-hover:text-lime size-6 transition-colors duration-200"
                    aria-hidden="true"
                  />
                  <span className="font-display text-olive text-sm tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-fg text-lg font-semibold">{service.name}</h3>
                  <p className="text-olive mt-1 text-xs tracking-wider uppercase">
                    {service.oneLiner}
                  </p>
                </div>
                <p className="text-muted text-sm leading-relaxed">{service.blurb}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
