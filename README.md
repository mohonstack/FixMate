# FixMate

**FixMate** is a full-stack, role-based repair service booking platform: customers request repairs for phones, laptops, ACs, refrigerators and more, technicians run the job from acceptance to completion, and administrators moderate the marketplace — with real Stripe checkout in between.

> 🛠 **Purpose:** give customers a trustworthy way to book a technician, give technicians a real workflow (listings → incoming jobs → earnings), and give admins full oversight of a two-sided repair marketplace.

**Live client:** https://fix-mate-two-rho.vercel.app
**API server:** https://fixmate-server.onrender.com (Express, separate repo: [FixMate-server](https://github.com/mohonstack/FixMate-server))

---

## Admin credentials

| Field | Value |
| --- | --- |
| Email | `admin@fixmate.dev` |
| Password | `FixMate#Admin2026` |

Admins cannot self-register — BetterAuth's database hooks force every public sign-up to `customer` or `technician`. The account above is seeded with `npm run seed:admin` (see below).

### Demo accounts

The live database ships with a polished demo dataset (4 approved services, 3 bookings covering requested → in-progress → completed-unpaid) so every dashboard looks alive:

| Role | Email | Password | Try this |
| --- | --- | --- | --- |
| Admin | `admin@fixmate.dev` | `FixMate#Admin2026` | moderate services, change roles |
| Technician | `technician@fixmate.dev` | `FixMate#Tech2026` | accept the pending job, complete the AC job |
| Customer | `customer@fixmate.dev` | `FixMate#Cust2026` | pay the completed laptop job with Stripe test card |

Re-seed or wipe with `npm run seed:demo` (add `--clean` for cleanup only, `--fresh` to rebuild from scratch).

---

## Key features

**Roles** — `customer`, `technician`, `admin`, enforced on every API route and mirrored in the dashboard navigation. Role mismatches redirect to the role's own home, never to the sign-in page, and a reload never bounces a signed-in user out of a private route.

**Customers**
- Browse a live catalog with search, category/mode filters, sorting and pagination
- Service detail pages with a validated repair-request form (phone, address, preferred date, problem)
- One active request per service per customer; you can never request your own service
- Job tracking with a `requested → accepted → in-progress → completed → paid` timeline, cancellation while still `requested`, and **Pay Now** through Stripe Checkout on completed jobs
- Receipt history with Stripe transaction references

**Technicians**
- Create/edit listings with photo upload (ImgBB), base price, duration, mode and service area
- Admin moderation: new or edited listings go back to `pending` until approved
- Availability toggle, delete, and moderation badges on every listing
- Incoming-jobs pipeline: accept / reject, start, and complete with a validated final amount — only the owning technician can move a job, and paid jobs are frozen server-side
- Earnings dashboard fed by cleared Stripe payments

**Administrators**
- Live platform stats (revenue, accounts, service approval mix, booking mix)
- Moderation queue to approve or reject listings
- All-bookings and payments ledgers with search
- User directory with role management (self-changes and last-admin demotion are refused by the server)
- Read-only everywhere a customer or technician owns the action

**Payments** — Stripe Checkout sessions created server-side (amounts never trusted from the browser), webhook verified by signature and idempotent on `stripeSessionId`, plus a post-redirect `/api/payments/verify` so the UI flips to *paid* even before the webhook lands.

---

## Stack & npm packages

**Client — Next.js 16 (App Router), React 19**

| Package | Why |
| --- | --- |
| `next`, `react`, `react-dom` | App framework + UI |
| `better-auth`, `@better-auth/mongo-adapter` | email/password auth, sessions, role-aware database hooks |
| `mongodb` | BetterAuth adapter + `/api/token` JWT exchange |
| `jsonwebtoken` | short-lived Bearer tokens handed to the Express API |
| `lucide-react` | icon system |
| `tailwindcss`, `class-variance-authority`, `clsx`, `tailwind-merge` | design system |
| `react-day-picker` | preferred-date picker |
| `next-themes`, `embla-carousel-react`, `date-fns` | theme, landing carousel, date formatting |

**Server — Express 5 (ESM), MongoDB** (repo: `FixMate-server`)

`express`, `mongodb`, `jsonwebtoken`, `zod`, `stripe`, `cors`, `dotenv`

---

## Repository layout

```
FixMate/                 ← this repo: Next.js client (Vercel)
├── app/                 # routes: landing, catalog, dashboard (role sections)
├── components/          # auth guard, dashboard shell, booking UI, forms
├── lib/                 # better-auth config, API client, shared types
├── scripts/
│   ├── seed-admin.mjs   # creates/promotes the admin account
│   ├── seed-demo.mjs    # polished demo services/bookings (+ cleanup)
│   └── e2e-payments.mjs # 18-check payment pipeline E2E (npm run test:e2e)
└── .env.local           # browser keys (NEXT_PUBLIC_*) — never on the server

FixMate-server/          ← Express API (Render)
└── index.js             # the ENTIRE API in one file: routes, controllers,
                         # zod validators, Stripe webhook, boot
```

Both repos share **one MongoDB database** (`fixmate`) and one `JWT_SECRET`, so the client can mint a 12-hour Bearer token from a BetterAuth session cookie at `POST /api/token` and the API trusts it.

---

## Getting started

### 1. Client

```bash
npm install
cp .env.example .env              # server-side keys (Mongo, BetterAuth, JWT)
cp .env.local.example .env.local  # browser keys (NEXT_PUBLIC_*)
npm run dev                       # http://localhost:3000
```

| Variable | File | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` (or `NEXT_PUBLIC_API_URL`) | `.env.local` | Express API base URL |
| `NEXT_PUBLIC_IMGBB_API_KEY` | `.env.local` | profile-photo uploads at sign-up |
| `NEXT_PUBLIC_APP_URL` | `.env.local` | canonical links |
| `MONGODB_URI` | `.env` | shared database (`fixmate`) |
| `BETTER_AUTH_SECRET` / `BETTER_AUTH_URL` / `BETTER_AUTH_TRUSTED_ORIGINS` | `.env` | auth + trusted origins |
| `JWT_SECRET` | `.env` | must match `FixMate-server/.env` exactly |

Templates for both files are committed (`.env.example`, `.env.local.example`); the real files are gitignored.

### 2. Server

```bash
cd ../FixMate-server
npm install
cp .env.example .env   # Mongo, JWT, BetterAuth secret, Stripe, ImgBB
npm run dev            # http://localhost:5000
```

### 3. Seed the accounts

```bash
npm run seed:admin   # create/promote the admin
npm run seed:demo    # optional: clean test data + demo services/bookings
```

### 4. Try the flow

1. Sign in as **customer** (`customer@fixmate.dev`) → open a service → *Send repair request*
2. Sign in as **technician** (`technician@fixmate.dev`) → accept the pending iPhone job, start and complete the AC job with a final amount
3. Back as the customer → **Pay Now** on the completed laptop job (Stripe test card `4242 4242 4242 4242`) → the job flips to *paid* and the technician's earnings update
4. Sign in as the **admin** (`admin@fixmate.dev`) → moderate services, inspect bookings, change roles

---

## Testing payments

Stripe runs in **test mode**. Card `4242 4242 4242 4242`, any future expiry, any CVC. The webhook endpoint must exist in the Stripe dashboard (test mode) pointing at the deployed server's `/api/payments/webhook`, with the signing secret stored as `STRIPE_WEBHOOK_SECRET`.

---

## Deployment

| App | Platform | Notes |
| --- | --- | --- |
| Client | **Vercel** | set every `NEXT_PUBLIC_*` + server `.env` keys in project settings |
| Server | **Render** | `render.yaml` included; set `CLIENT_URL`, `JWT_SECRET`, `STRIPE_WEBHOOK_SECRET` |

Production checklist:

- add the Vercel domain to `BETTER_AUTH_TRUSTED_ORIGINS` and the server's CORS allow-list
- point `BETTER_AUTH_URL` / `NEXT_PUBLIC_API_URL` at the live domains
- create the Stripe webhook (test mode) and copy its signing secret into `STRIPE_WEBHOOK_SECRET`
- run `npm run seed:admin` once against the production database

---

## License

MIT — built as a portfolio project. Test-mode Stripe and ImgBB keys only; never commit real secrets.
