# careSkin — Skincare Product Catalog (V1)

Private, internal skincare product catalog built with Next.js (App Router) and Supabase.
Not an e-commerce app — no sales, orders, inventory, or public product links in V1.

## Tech Stack

- [Next.js 16](https://nextjs.org/docs) (App Router, TypeScript)
- [Supabase](https://supabase.com) — PostgreSQL, Auth, Storage
- [HeroUI v3](https://heroui.com/) — UI components
- [Tailwind CSS 4](https://tailwindcss.com)
- `html-to-image` — Image Studio PNG export

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in values from
Supabase Dashboard → Project Settings → API:

```bash
# Dashboard → Project Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...   # "Supabase publishable key"
SUPABASE_SECRET_KEY=sb_secret_...                         # "Supabase secret key"
```

Key mapping (Supabase deprecated legacy `anon`/`service_role` names):

| Dashboard label | Env var | Public? |
| --- | --- | --- |
| Supabase URL | `NEXT_PUBLIC_SUPABASE_URL` | yes |
| Supabase publishable key | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes — browser key, gated by RLS |
| Supabase secret key | `SUPABASE_SECRET_KEY` | **no** — server-only, bypasses RLS |
| Supabase JWKS URL | not used | — |

The app URL does **not** go in `.env` — configure it on Supabase itself:
Dashboard → Authentication → URL Configuration → set **Site URL** to
`http://localhost:3000` and add the same under **Redirect URLs**.

Optional overrides: `NEXT_PUBLIC_PRODUCT_IMAGE_BUCKET` (default `product-images`),
`NEXT_PUBLIC_CURRENCY` (default `BDT`).

> Node.js 22+ recommended — `@supabase/supabase-js` deprecates Node 20.

### 3. Create the database schema

Requires the [Supabase CLI](https://supabase.com/docs/guides/cli) (`npx supabase --version`).

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

Migrations live in `supabase/migrations/`:

| Migration | Contents |
| --- | --- |
| `20261019153000_init_schema.sql` | `profiles`, `categories`, `products`, `product_images`, triggers, RLS |
| `20261019153100_storage_bucket.sql` | private `product-images` storage bucket + policies |

For a hosted project, run `supabase/seed.sql` once via the SQL editor
(sample categories and products).

### 4. Create the first supervisor

1. Start the app (`npm run dev`) and sign up is not public — create the first
   user from Dashboard → Authentication → Users → "Add user", or temporarily
   enable sign-ups.
2. Promote it:

```sql
update public.profiles set role = 'supervisor' where email = 'you@example.com';
```

3. Sign in at `/login`. The supervisor can then invite the rest of the team
   from `/settings/users`.

### 5. Run

```bash
npm run dev    # http://localhost:3000
npm run lint   # eslint --fix
npm run build  # production build
```

## Schema

- **profiles** — one row per auth user; `role` is `supervisor | user`.
  Auto-created by trigger on `auth.users` insert; only supervisors can change roles.
- **products** — name, SKU (unique), brand, category FK, description,
  pricing (`cost_price`, `min_price`, `max_price`, `recommended_price`,
  optional `promo_price`), `status` (`active | archived`), timestamps.
- **product_images** — storage path, `is_primary` (partial unique index per
  product), `display_order`. Cascade delete with product.
- **categories** — name + unique slug.

RLS: catalog tables are full CRUD for any authenticated user; `profiles` is
readable by all authenticated users, writable by self (role column guarded by
trigger) and managed by supervisors. Future sales/inventory tables can reference
`products.id` without redesign.

## Routes

| Route | Purpose |
| --- | --- |
| `/login` | sign in (session handled by `proxy.ts`) |
| `/dashboard` | counts + recently updated |
| `/products` | catalog: search, category/status filters, cards |
| `/products/new` | create product + initial images |
| `/products/[id]` | detail, images (primary/reorder/delete), archive |
| `/products/[id]/edit` | edit product |
| `/image-studio` | customer-facing image export |
| `/settings/users` | supervisor-only team management |

## Key decisions

- **Admin Mode** is a client-side toggle (localStorage) that reveals internal
  financials — buying cost, price limits, estimated profit, gross margin — in
  catalog cards and product detail. It is a UI convenience, not a security
  boundary (granular authorization is a future release, per the V1 brief).
- **Image Studio export privacy** is enforced structurally: the export canvas
  receives only an `ExportItem` allowlist (`name`, `brand`, `imageUrl`, selected
  `price`, optional footer text). Cost, min/max limits, profit, margin and notes
  never reach the export DOM, regardless of Admin Mode.
- **Price overrides** in Image Studio live in component state only and never
  write back to stored product prices.
- **Image uploads** happen server-side inside server actions (authenticated
  session client), storing paths in Postgres and files in the private
  `product-images` bucket; pages render time-limited signed URLs.
- **Session/auth** uses `@supabase/ssr` with `proxy.ts` (Next 16's middleware
  replacement) for cookie refresh and route guarding.

## Out of scope (V1)

Sales/orders, inventory, customer accounts, checkout/payments, public product
links, automated reports, advanced role-based data restrictions.

## License

[MIT](./LICENSE)
