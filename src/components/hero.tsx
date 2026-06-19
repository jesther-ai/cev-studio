import { Check } from "lucide-react";

import { ContactForm } from "@/components/contact-form";
import { site } from "@/content/site";

export function Hero() {
  const { hero, form } = site;

  return (
    <section className="relative overflow-hidden">
      {/* Subtle lime glow at the top — the only hint of gradient, kept faint. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px]"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, rgba(190,242,100,0.08), transparent 70%)",
        }}
      />

      <div className="mx-auto max-w-6xl px-6 pb-20 pt-14 sm:pb-28 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left — the pitch */}
          <div className="max-w-xl">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-olive">
              {hero.eyebrow}
            </p>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-fg sm:text-5xl lg:text-6xl">
              {hero.headlineLead}
              <span className="text-lime">{hero.headlineAccent}</span>
              {hero.headlineTail}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              {hero.subcopy}
            </p>
            <ul className="mt-8 flex flex-col gap-3">
              {hero.points.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 text-sm text-muted"
                >
                  <Check
                    className="size-4 shrink-0 text-lime"
                    aria-hidden="true"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Right — the hero: the contact form */}
          <div id="start" className="scroll-mt-24 lg:pl-4">
            <div className="rounded-3xl border border-border bg-surface/40 p-6 shadow-2xl shadow-black/40 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-fg">
                {form.heading}
              </h2>
              <p className="mt-1.5 text-sm text-muted">{form.subcopy}</p>
              <div className="mt-6">
                <ContactForm copy={form.copy} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
