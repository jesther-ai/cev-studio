# cev.studio

A one-page landing site for **cev.studio**, a small digital studio working across
Web Development, Mobile Apps, Brand Identity, and 3D Modelling.

The **contact form is the hero**: visitors start a project in three fields,
submissions are stored in Supabase, and a password-gated `/admin` view lists
them newest-first.

> Dark theme, lime accent (rationed to the headline accent, the primary CTA, and
> focus states), olive as the supporting tone.

---

## Stack

| Concern    | Choice                                                            |
| ---------- | ----------------------------------------------------------------- |
| Framework  | Next.js 15 (App Router), React 19, TypeScript                     |
| Styling    | Tailwind CSS v4 (CSS-first `@theme` tokens)                       |
| Form       | Server Action + `useActionState`, shared **Zod** schema           |
| Database   | Supabase (Postgres), single `submissions` table with RLS          |
| Anti-spam  | Honeypot field (no captcha)                                       |
| Admin auth | Single `ADMIN_PASSWORD` env → themed login page + httpOnly cookie |
| Hosting    | Vercel                                                            |
| Tooling    | pnpm, ESLint, Prettier                                            |

---

## Getting started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/migrations/0001_create_submissions.sql`](supabase/migrations/0001_create_submissions.sql)
   (or `supabase db push` with the CLI). This creates the table, the
   newest-first index, and the RLS policy.
3. From **Project Settings → API**, copy the project URL, the `anon` public key,
   and the `service_role` key.

### 3. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in:

| Variable                        | Used by                        | Notes                          |
| ------------------------------- | ------------------------------ | ------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | form insert + admin read       | Project URL                    |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | form insert (RLS, insert-only) | Safe for the browser           |
| `SUPABASE_SERVICE_ROLE_KEY`     | `/admin` read                  | **Server only.** Bypasses RLS. |
| `ADMIN_PASSWORD`                | `/admin` gate                  | Use a long, random value       |

### 4. Run

```bash
pnpm dev          # http://localhost:3000
```

Visit **`/admin`** — you'll be redirected to a themed login page; enter the
`ADMIN_PASSWORD` you set.

---

## Scripts

```bash
pnpm dev           # start the dev server
pnpm build         # production build
pnpm start         # serve the production build
pnpm lint          # ESLint (next/core-web-vitals + next/typescript)
pnpm typecheck     # tsc --noEmit
pnpm format        # Prettier write
```

---

## How it works

### The form (the hero)

- A **Server Action** (`src/app/actions.ts`) receives the `FormData`, so the
  form submits and works **without client JavaScript** (progressive enhancement).
- The same **Zod** schema (`src/lib/schema.ts`) validates on the client for
  instant feedback and is re-run on the server — the server is the source of
  truth. Validation errors come back keyed by field, and typed values are
  echoed so a failed submit never loses what was typed.
- A **honeypot** field (`company`) is rendered off-screen and hidden from
  assistive tech. Bots that auto-fill every input trip it; we silently accept
  and drop those submissions.

### Storage & access (RLS)

The `submissions` table has Row Level Security enabled:

- The **anon** role may `INSERT` (only `name`, `email`, `message`) — and nothing
  else. There is no `SELECT` policy for anon, so submissions can't be read back
  through the public API.
- `/admin` reads rows with the **service-role** key, which bypasses RLS. That
  client (`src/lib/supabase/admin.ts`) is marked `server-only`, so the build
  fails if it's ever imported into a client bundle.

### `/admin` gate

`src/middleware.ts` protects `/admin/*` and redirects unauthenticated requests
to a **themed `/admin/login` page** (instead of the browser's native Basic Auth
dialog). Submitting the correct `ADMIN_PASSWORD` (compared in constant time)
sets an **httpOnly cookie** holding a SHA-256 token derived from the password —
the plaintext never reaches the browser, and rotating the password invalidates
every session. It fails closed: no valid cookie → bounced to login. A **Log
out** button clears the cookie.

---

## Data model

```sql
create table public.submissions (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  message    text not null,
  created_at timestamptz not null default now()
);
-- RLS: anon may INSERT (name, email, message) only; no anon SELECT.
```

---

## Project structure

```
src/
  app/
    actions.ts            # submitContact server action (validate → insert)
    layout.tsx            # fonts (Space Grotesk + Inter) + metadata
    page.tsx              # landing page composition
    globals.css           # Tailwind v4 @theme tokens (palette + fonts)
    icon.svg              # favicon / brand mark
    admin/page.tsx        # submissions list (cookie-gated) + log out
    admin/actions.ts      # login / logout server actions (set/clear cookie)
    admin/login/          # themed login page + client form
  components/              # header, hero, contact-form, services, studio, footer
  content/site.ts         # all copy in one place
  lib/
    schema.ts             # shared Zod schema + honeypot
    auth.ts               # admin session token + constant-time compare
    env.ts                # lazily-validated env access
    supabase/server.ts    # anon client (RLS, insert-only)
    supabase/admin.ts     # service-role client (server-only)
  middleware.ts           # /admin cookie-session gate → /admin/login
supabase/migrations/      # SQL: table + RLS
```

---

## Deploy (Vercel)

1. Push to GitHub and import the repo into Vercel.
2. Add the four environment variables above in the project settings.
3. Run the SQL migration against your Supabase project.
4. Deploy.

---

## Deliberately skipped (trade-offs)

To stay within scope, these were intentionally left out:

- **Email notifications** on submit (e.g. Resend) — the `/admin` view covers
  reading submissions.
- **Captcha / rate limiting** beyond the honeypot.
- **A full auth provider** for `/admin` — a single password gate is enough to
  keep submissions private for this scope.
