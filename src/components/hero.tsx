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

      <div className="mx-auto max-w-6xl px-6 pt-14 pb-20 sm:pb-28 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left — the pitch */}
          <div className="max-w-xl">
            <p className="text-olive text-sm font-medium tracking-[0.18em] uppercase">
              {hero.eyebrow}
            </p>
            <h1 className="font-display text-fg mt-5 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              {hero.headlineLead}
              <span className="text-lime">{hero.headlineAccent}</span>
              {hero.headlineTail}
            </h1>
            <p className="text-muted mt-6 text-lg leading-relaxed">{hero.subcopy}</p>
            <ul className="mt-8 flex flex-col gap-3">
              {hero.points.map((point) => (
                <li key={point} className="text-muted flex items-center gap-3 text-sm">
                  <Check className="text-lime size-4 shrink-0" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Right — the hero: the contact form. tabIndex makes the skip-link
              target focusable so keyboard focus actually lands here. */}
          <div id="start" tabIndex={-1} className="scroll-mt-24 focus:outline-none lg:pl-4">
            <div className="border-border bg-surface/40 rounded-3xl border p-6 shadow-2xl shadow-black/40 sm:p-8">
              <h2 className="font-display text-fg text-xl font-semibold">{form.heading}</h2>
              <p className="text-muted mt-1.5 text-sm">{form.subcopy}</p>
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
