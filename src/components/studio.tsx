import { ArrowUpRight } from "lucide-react";

import { site } from "@/content/site";

export function Studio() {
  const { studio } = site;

  return (
    <section id="studio" className="border-border scroll-mt-20 border-t">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1fr] lg:gap-16">
          <header>
            <p className="text-olive text-sm font-medium tracking-[0.18em] uppercase">
              {studio.eyebrow}
            </p>
            <h2 className="font-display text-fg mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              {studio.heading}
            </h2>
          </header>

          <div>
            <p className="text-muted text-lg leading-relaxed">{studio.body}</p>

            <dl className="border-border mt-10 grid grid-cols-1 gap-6 border-t pt-8 sm:grid-cols-3">
              {studio.stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="font-display text-lime text-4xl font-semibold">
                      {stat.value}
                    </span>
                    <span className="text-muted mt-1 block text-sm">{stat.label}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <p className="text-muted mt-10">
              {studio.closer}{" "}
              <a
                href={studio.closerCta.href}
                className="text-lime focus-visible:outline-lime inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {studio.closerCta.label}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
