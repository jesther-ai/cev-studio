import type { ContactCopy } from "@/components/contact-form";

/**
 * Single source of truth for all site copy. Components stay presentational and
 * pull strings from here, so the whole voice of the site lives in one file.
 */

export type Service = {
  /** Stable key used to pick the icon in the Services component. */
  key: "web" | "mobile" | "brand" | "3d";
  name: string;
  oneLiner: string;
  blurb: string;
};

export const site = {
  name: "cev.studio",

  meta: {
    title: "cev.studio — web, mobile, brand & 3D studio",
    description:
      "A small studio building for web, mobile, brand identity, and 3D. Tell us what you're making — a real person reads every message and replies within a day.",
    url: "https://cev.studio",
  },

  nav: [
    { label: "Services", href: "#services" },
    { label: "Studio", href: "#studio" },
  ],
  navCta: { label: "Start a project", href: "#start" },

  hero: {
    eyebrow: "Digital studio — web · mobile · brand · 3D",
    headlineLead: "Tell us the ",
    headlineAccent: "hard part",
    headlineTail: ".",
    subcopy:
      "A small studio building for web, mobile, brand, and 3D. Tell us what you're making in a few lines — no discovery deck, no sales call. A real person reads every message and replies within a day.",
    points: [
      "A real person replies within a day",
      "No discovery deck, no sales call",
      "You talk to the people doing the work",
    ],
  },

  form: {
    heading: "Start a project",
    subcopy: "Name, email, and what you have in mind. That's the whole brief for now.",
    copy: {
      nameLabel: "Name",
      namePlaceholder: "Jane Rivera",
      emailLabel: "Email",
      emailPlaceholder: "jane@company.com",
      messageLabel: "What are you building?",
      messagePlaceholder:
        "A few lines about the project, the timeline, and the hard part.",
      cta: "Send it over",
      ctaHint: "No spam. A real person replies within a day — from a human address.",
      invalidSummary: "A couple of fields need a look before this can send.",
      errorGeneric:
        "Something broke on our end and your message didn't send. Give it another go in a moment.",
      successTitle: "Got it.",
      successBody:
        "Your message landed. We read every one ourselves and reply within a day — usually with a question or two.",
      successReset: "Send another",
    } satisfies ContactCopy,
  },

  services: {
    eyebrow: "What we do",
    heading: "Four crafts, one team.",
    subcopy:
      "We'd rather do four things properly than fifteen halfway. Same hands from kickoff to launch.",
    items: [
      {
        key: "web",
        name: "Web Development",
        oneLiner: "Fast sites, clean code",
        blurb:
          "Next.js and TypeScript, front to back — sites and web apps that load quick, age well, and don't break the first time someone edits the copy.",
      },
      {
        key: "mobile",
        name: "Mobile Apps",
        oneLiner: "iOS and Android, one codebase",
        blurb:
          "Native-feeling apps that ship to both stores from a single codebase — auth, payments, push, and the offline states people only notice when they're missing.",
      },
      {
        key: "brand",
        name: "Brand Identity",
        oneLiner: "A name that holds up",
        blurb:
          "Wordmark, type, color, and a short guide your team can actually follow — so the brand still looks like itself on a billboard and a 16px favicon.",
      },
      {
        key: "3d",
        name: "3D Modelling",
        oneLiner: "Render-ready, not just pretty",
        blurb:
          "Clean, render-ready models for product shots, web scenes, and short loops — topology that holds up when someone asks for a 50° rotation at 2am.",
      },
    ] satisfies Service[],
  },

  studio: {
    eyebrow: "The studio",
    heading: "Small on purpose.",
    body: "No account managers, no hand-offs. The people who scope your project are the ones who build it — and we answer our own email. We take a few projects at a time so each one gets the same hands start to finish.",
    stats: [
      { value: "4", label: "disciplines" },
      { value: "1", label: "team, start to finish" },
      { value: "0", label: "account managers" },
    ],
    closer: "Have something in mind?",
    closerCta: { label: "Start a project", href: "#start" },
  },

  footer: {
    tagline: "Four crafts, one team.",
    note: "Built in-house. We answer our own email.",
    copyright: "© 2026 cev.studio",
  },
} as const;
