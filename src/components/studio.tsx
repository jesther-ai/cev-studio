import { ArrowUpRight } from "lucide-react";

import { site } from "@/content/site";

export function Studio() {
  const { studio } = site;

  return (
    <section id="studio" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1fr] lg:gap-16">
          <header>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-olive">
              {studio.eyebrow}
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
              {studio.heading}
            </h2>
          </header>

          <div>
            <p className="text-lg leading-relaxed text-muted">{studio.body}</p>

            <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-border pt-8">
              {studio.stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="font-display text-4xl font-semibold text-lime">
                      {stat.value}
                    </span>
                    <span className="mt-1 block text-sm text-muted">
                      {stat.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-10 text-muted">
              {studio.closer}{" "}
              <a
                href={studio.closerCta.href}
                className="inline-flex items-center gap-1 font-medium text-lime underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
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
