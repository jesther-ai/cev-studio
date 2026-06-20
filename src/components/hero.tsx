"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent } from "react";
import { ArrowLeft, Check } from "lucide-react";

import { ContactForm } from "@/components/contact-form";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

// Keep the resting card ribbon-like: its heading stays visible while the form
// fields remain below the clipped edge. The card is also shifted halfway past
// the right side of the viewport (see .project-window in globals.css).
const PEEK_HEIGHT = 154;

// useLayoutEffect on the client, useEffect on the server — lets us settle into
// the peek state before first paint (no flash of the full form) without the
// SSR "useLayoutEffect does nothing on the server" warning.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function Hero() {
  const { hero, form } = site;

  // The window starts open: that's the SSR / no-JS / reduced-motion state, so
  // the form is always usable. After mount we collapse it into the peek.
  const [mounted, setMounted] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [active, setActive] = useState(false);
  const [maxHeight, setMaxHeight] = useState<string>("none");

  const clipRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Fully revealed when: not yet enhanced, motion is reduced, or the user has
  // engaged the form. Otherwise it peeks.
  const open = !mounted || reduceMotion || active;
  const recede = active && !reduceMotion;

  // Enhance after hydration + track the user's motion preference.
  useIsoLayoutEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    setMounted(true);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Drive the clip height. When open we track the content's real height (via a
  // ResizeObserver) so error banners / the success card never get clipped.
  useIsoLayoutEffect(() => {
    if (!mounted || reduceMotion) {
      setMaxHeight("none");
      return;
    }
    if (!open) {
      setMaxHeight(`${PEEK_HEIGHT}px`);
      return;
    }
    const inner = contentRef.current;
    if (!inner) return;
    const sync = () => setMaxHeight(`${inner.offsetHeight}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [mounted, reduceMotion, open]);

  const engage = useCallback(() => setActive(true), []);

  // The header and studio CTAs are regular #start links rendered outside this
  // client component. Delegate their clicks here so they retain native anchor
  // scrolling while also toggling the tucked-away form.
  useEffect(() => {
    const toggleFromProjectLink = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || !target.closest('a[href="#start"]')) return;
      setActive((current) => !current);
    };

    document.addEventListener("click", toggleFromProjectLink);
    return () => document.removeEventListener("click", toggleFromProjectLink);
  }, []);

  // Once revealed, a tap anywhere outside the card tucks it back behind the
  // page edge. The form stays mounted, so partially entered values are kept.
  useEffect(() => {
    if (!active || reduceMotion) return;

    const dismissOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || clipRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest('a[href="#start"]')) return;
      setActive(false);
    };

    document.addEventListener("pointerdown", dismissOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", dismissOnOutsidePointer);
  }, [active, reduceMotion]);

  // When focus leaves the window, peek again — but only if nothing's been typed
  // and the form is still showing its fields (keep success / dirty states open).
  const handleBlur = useCallback((event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && clipRef.current?.contains(next)) return;

    const fields = contentRef.current?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'input[name="name"], input[name="email"], textarea[name="message"]',
    );
    if (!fields || fields.length === 0) return; // success card or no form — stay open
    const dirty = Array.from(fields).some((field) => field.value.trim() !== "");
    if (!dirty) setActive(false);
  }, []);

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
          {/* Left — the pitch. Recedes when the form is engaged. */}
          <div
            className={cn(
              "max-w-xl transition-[opacity,transform,filter] duration-[600ms] ease-out",
              "motion-reduce:translate-x-0 motion-reduce:scale-100 motion-reduce:opacity-100",
              recede
                ? "opacity-60 blur-[1px] lg:-translate-x-1 lg:scale-[0.98]"
                : "blur-0 translate-x-0 scale-100 opacity-100",
            )}
          >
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

          {/* Right — the form, as a window that peeks from the page edge. tabIndex makes
              the skip-link target focusable so keyboard focus lands here. */}
          <div id="start" tabIndex={-1} className="scroll-mt-24 focus:outline-none lg:pl-4">
            <div
              ref={clipRef}
              onPointerDown={engage}
              onFocusCapture={engage}
              onBlurCapture={handleBlur}
              style={{ maxHeight }}
              data-state={open ? "open" : "peeking"}
              className={cn(
                "project-window border-border bg-surface/80 relative origin-top-right overflow-hidden rounded-3xl border backdrop-blur-sm",
                "transition-[max-height,transform,box-shadow] ease-out will-change-transform",
                "motion-reduce:transform-none motion-reduce:transition-none",
                open
                  ? "shadow-2xl shadow-black/50 duration-[650ms]"
                  : "cursor-pointer shadow-2xl shadow-black/60 duration-[560ms]",
              )}
            >
              <div ref={contentRef} className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-3">
                  {/* A real button gives the peeking ribbon an explicit keyboard
                      and screen-reader affordance. Pointer/focus capture above
                      still lets the whole visible edge engage the window. */}
                  <button
                    type="button"
                    onClick={engage}
                    aria-label="Open project form"
                    className={cn(
                      "border-lime/30 bg-lime/10 text-lime mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full border",
                      "focus-visible:outline-lime hover:bg-lime/20 transition-[opacity,transform,background-color] duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
                      open
                        ? "pointer-events-none -translate-x-2 opacity-0"
                        : "translate-x-0 opacity-100",
                    )}
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-fg text-xl font-semibold">{form.heading}</h2>
                    <p className="text-muted mt-1.5 text-sm">{form.subcopy}</p>
                  </div>
                </div>

                <div className="mt-6">
                  <ContactForm copy={form.copy} />
                </div>
              </div>

              {/* The lower edge clips the fields so the resting state reads as
                  a slim ribbon, rather than a disabled half-form. */}
              <div
                aria-hidden="true"
                className={cn(
                  "from-bg via-bg/70 pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t to-transparent transition-opacity duration-500 ease-out",
                  open ? "opacity-0" : "opacity-100",
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
