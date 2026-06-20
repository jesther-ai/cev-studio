# cev.studio

A one-page landing site for **cev.studio**, a small digital studio working across
Web Development, Mobile Apps, Brand Identity, and 3D Modelling.

The **contact form is the hero**: visitors start a project in three fields,
submissions are stored in Supabase, and a password-gated `/admin` view lists
them **live** (newest-first, with no manual refresh).

> Dark theme, lime accent (rationed to the headline accent, the primary CTA, and
> focus states), olive as the supporting tone.

**▶ Live:** https://cev-studio-ten.vercel.app · **Admin:** https://cev-studio-ten.vercel.app/admin

---

## Stack

| Concern    | Choice                                                            |
| ---------- | ----------------------------------------------------------------- |
| Framework  | Next.js 15 (App Router), React 19, TypeScript                     |
| Styling    | Tailwind CSS v4 (CSS-first `@theme` tokens)                       |
| Form       | Server Action + `useActionState`, shared **Zod** schema           |
| Database   | Supabase (Postgres), single `submissions` table with RLS          |
| Live feed  | Supabase Realtime broadcast (content-free ping → admin refetch)   |
| Anti-spam  | Honeypot field (no captcha)                                       |
| Admin auth | Single `ADMIN_PASSWORD` env → themed login page + httpOnly cookie |
| Hosting    | Vercel (with `@vercel/analytics`)                                 |
| Tooling    | pnpm, ESLint, Prettier                                            |

---

## Getting started

> Requires **Node 18.18+** and **pnpm** (`corepack enable` will pin the version
> in `package.json`).

### 1. Install dependencies

```bash
pnpm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/migrations/0001_create_submissions.sql`](supabase/migrations/0001_create_submissions.sql)
   (or `supabase db push` with the CLI). This creates the table, the
   newest-first index, and the insert-only RLS policy + column grants.
3. From **Project Settings → API**, copy the project URL, the `anon` public key
   (or a modern `sb_publishable_…` key), and the `service_role` key.

> No extra step is needed to enable the live feed — it rides Supabase's built-in
> Realtime **broadcast** endpoint, which is on by default.

### 3. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in:

| Variable                        | Used by                              | Notes                          |
| ------------------------------- | ------------------------------------ | ------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | form insert · admin read · live ping | Project URL                    |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | form insert (RLS) · realtime listen  | Safe for the browser           |
| `SUPABASE_SERVICE_ROLE_KEY`     | `/admin` read                        | **Server only.** Bypasses RLS. |
| `ADMIN_PASSWORD`                | `/admin` gate                        | Use a long, random value       |

### 4. Run

```bash
pnpm dev          # http://localhost:3000
```

Visit **`/admin`** — you'll be redirected to a themed login page; enter the
`ADMIN_PASSWORD` you set. Submit the contact form in another tab and watch the
new message appear in the admin list without a refresh.

---

## Scripts

```bash
pnpm dev           # start the dev server
pnpm build         # production build
pnpm start         # serve the production build
pnpm lint          # ESLint (next/core-web-vitals + next/typescript)
pnpm typecheck     # tsc --noEmit
pnpm format        # Prettier write   (format:check to verify only)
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

### Live updates (Realtime)

When an insert succeeds, the server fires a **content-free ping** on the public
`submissions` broadcast channel (`src/lib/supabase/realtime.ts`) via Realtime's
REST endpoint. The admin feed (`src/app/admin/submissions-feed.tsx`) holds an
open websocket and, on each ping, **refetches** the rows from the cookie-gated
`GET /admin/api/submissions` endpoint (service-role read).

The key property: **no submission data ever crosses the public channel** — only
a "something changed" signal. New rows are highlighted and the header shows a
live/connecting indicator. A **Reply** button opens a themed dialog
(`reply-dialog.tsx`); the dialog is design-only for now (the Send button is
intentionally inert — see *Deliberately skipped*).

### `/admin` gate

`src/middleware.ts` protects `/admin/*` (page **and** API route) and redirects
unauthenticated requests to a **themed `/admin/login` page** (instead of the
browser's native Basic Auth dialog). Submitting the correct `ADMIN_PASSWORD`
(compared in constant time) sets an **httpOnly cookie** holding a SHA-256 token
derived from the password — the plaintext never reaches the browser, and
rotating the password invalidates every session. It fails closed: no valid
cookie → bounced to login. A **Log out** button clears the cookie.

---

## Data model

```sql
create table public.submissions (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 200),
  email      text not null check (char_length(email) between 3 and 320),
  message    text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);
-- RLS: anon granted INSERT (name, email, message) only; no anon SELECT.
-- index on (created_at desc) backs the newest-first admin list.
```

---

## Project structure

```
src/
  app/
    actions.ts                 # submitContact server action (validate → insert → ping)
    layout.tsx                 # fonts (Space Grotesk + Inter), metadata, Vercel Analytics
    page.tsx                   # landing page composition
    globals.css                # Tailwind v4 @theme tokens (palette + fonts + animations)
    icon.svg                   # favicon / brand mark
    admin/page.tsx             # submissions list (cookie-gated) + log out
    admin/submissions-feed.tsx # live list: realtime listen → refetch + reply trigger
    admin/reply-dialog.tsx     # themed reply popup (design-only Send for now)
    admin/actions.ts           # login / logout server actions (set/clear cookie)
    admin/api/submissions/     # GET route the live feed refetches (service-role)
    admin/login/               # themed login page + client form
  components/                  # header, hero, contact-form, services, studio, footer, logo
  content/site.ts              # all copy in one place
  lib/
    schema.ts                  # shared Zod schema + honeypot
    contact.ts                 # contact form state/value types
    types.ts                   # Submission row type
    auth.ts                    # admin session token + constant-time compare
    env.ts                     # lazily-validated env access
    realtime.ts                # isomorphic channel/event name constants
    utils.ts                   # cn() class merge helper
    supabase/server.ts         # anon client (RLS, insert-only)
    supabase/admin.ts          # service-role client (server-only)
    supabase/browser.ts        # anon browser client (realtime websocket only)
    supabase/realtime.ts       # server-side broadcast ping (server-only)
  middleware.ts                # /admin cookie-session gate → /admin/login
supabase/migrations/           # SQL: table + index + RLS
```

---

## Deployment

### Currently deployed

| What       | Where                                                                  |
| ---------- | ---------------------------------------------------------------------- |
| Live site  | **https://cev-studio-ten.vercel.app**                                  |
| Host       | Vercel — project `cev-studio` (team `jesthers-projects`)               |
| Dashboard  | https://vercel.com/jesthers-projects/cev-studio                        |
| Database   | Supabase project `ewjibooswqkxisunkqla`                                |

The four environment variables are set on the Vercel **Production** environment.
(Preview/Development environments are not populated — fill them in if you want
working preview deploys.)

**Redeploy production** (with the Vercel CLI, from the repo root):

```bash
vercel deploy --prod --yes --scope jesthers-projects
```

### Deploying your own copy

1. Run the SQL migration against your Supabase project (see *Getting started*).
2. Import the repo into Vercel (or `vercel link` an existing project).
3. Add the four environment variables in **Project Settings → Environment
   Variables** (at minimum for Production).
4. Deploy — `vercel --prod`, or push to the connected branch.

---

## Deliberately skipped (trade-offs)

To stay within scope, these were intentionally left out:

- **Sending the reply** — the reply dialog is wired up visually; its Send button
  is inert until a mail transport (e.g. Resend) or `mailto:` handoff is added.
- **Email notifications** on submit — the live `/admin` view covers reading
  submissions in real time.
- **Captcha / rate limiting** beyond the honeypot.
- **A full auth provider** for `/admin` — a single password gate is enough to
  keep submissions private for this scope.
