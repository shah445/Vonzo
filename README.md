# Print Shop

A print shop built with Next.js, in two halves:

- **Storefront** (`/`): home, product list and search, category pages, a
  product page with a live price for every quantity and turnaround, and a
  basket.
- **Admin panel** (`/admin`): where the catalog the storefront shows is built.

Checkout, payment, customer accounts, orders and artwork upload are not built
yet. The basket ends at a disabled checkout button.

## Run it

```bash
npm install
npm run dev
```

Open <http://localhost:3000> for the shop, or
<http://localhost:3000/admin> and sign in with `ADMIN_EMAIL` and
`ADMIN_PASSWORD` from `.env`.

On a fresh checkout, copy `.env.example` to `.env`, fill it in, then run
`npm run setup`. That creates the database, the admin account and a small
sample catalog.

To change the admin password, edit `ADMIN_PASSWORD` in `.env` (10 characters or
more) and run `npm run db:seed`. The seed only adds the sample catalog when the
catalog is empty, so it is safe to run again.

`npm run db:samples` tops an existing catalog up with the sample items it does
not have yet (12 products across 6 categories in all). It matches by slug or
name and only adds: nothing already there is changed or removed. Restart
`npm run dev` afterwards, for the reason under [The storefront](#the-storefront).

## How the catalog fits together

| Admin page  | What it holds                                                                 |
| ----------- | ----------------------------------------------------------------------------- |
| Categories  | Groups shown in the shop menu. A product can sit in several.                  |
| Options     | The reusable library: Size, Paper, Lamination and so on, each with choices.   |
| Turnarounds | Delivery speeds, each with a default surcharge.                               |
| Products    | Pick options from the library, set a base price per quantity, choose speeds.  |

A price is worked out as:

```
(base price for the quantity × (1 + percentage options) + fixed options) × (1 + turnaround surcharge)
```

The product editor shows the resulting price grid as you type. The storefront
uses the same calculation, from `src/lib/pricing.ts`.

## The storefront

| Address            | Shows                                                             |
| ------------------ | ----------------------------------------------------------------- |
| `/`                | Home: categories, featured products, how it works, turnarounds    |
| `/products`        | Every published product; `?q=` searches                           |
| `/category/[slug]` | The products in one category                                      |
| `/products/[slug]` | Options, the quantity × turnaround price grid, add to basket      |
| `/basket`          | The basket, kept in the browser                                   |

- Only **published** products appear, and only categories that are switched on
  and hold at least one published product.
- A product with no image gets a drawing chosen from its name and category.
  Upload an image in the admin to replace it.
- The basket lives in the browser's local storage. The server works out every
  price again when the basket is opened, so a stale or edited price is
  corrected and a product that has been taken off sale is marked unavailable.
- Catalog reads are cached for an hour. Saving anything in the admin clears
  the cache straight away. A change made outside the app (the seed scripts,
  `db:studio`) only shows after the server restarts or the next admin save.
- The wording on the home page and footer is in `src/lib/shop-content.ts`.
  The colours (`--color-paper`, `--color-ink`, `--color-process-*`) are in
  `src/app/globals.css`.

## Deploying to Vercel

Vercel has no disk that lasts between requests, so two things live elsewhere
when the app is deployed. Nothing changes on your own machine.

| Locally                      | On Vercel                                         |
| ---------------------------- | ------------------------------------------------- |
| SQLite file `prisma/dev.db`  | A hosted SQLite database on [Turso](https://turso.tech) |
| Images in `./uploads`        | A Vercel Blob store                               |

The app picks the database from `DATABASE_URL` and uses a Blob store when one
is connected to the project.

**1. Put the database online** (needs the [Turso CLI](https://docs.turso.tech/cli/installation))

```bash
brew install tursodatabase/tap/turso
turso auth signup                    # or: turso auth login
turso db create print-shop           # an empty database
sqlite3 prisma/dev.db .dump | turso db shell print-shop   # tables and data
turso db show print-shop --http-url  # → DATABASE_URL
turso db tokens create print-shop    # → DATABASE_AUTH_TOKEN
```

Check it arrived before deploying, because the Vercel build reads the
database and fails with "no such table" if it is empty:

```bash
turso db shell print-shop "select count(*) from Product"
```

The hosted database is a copy: the catalog, and the admin account with the
same email and password. From then on the two are separate.

**2. Put the code on GitHub**, in a private repository.

**3. Create the Vercel project**: import the repository at
<https://vercel.com/new> and add these environment variables before deploying.

| Variable              | Value                                              |
| --------------------- | -------------------------------------------------- |
| `DATABASE_URL`        | The `https://…turso.io` URL from step 1            |
| `DATABASE_AUTH_TOKEN` | The token from step 1                              |
| `SESSION_SECRET`      | A new one: `openssl rand -base64 32`               |

**4. Add image storage**: in the Vercel dashboard create a Blob store with
**Public** access (it cannot be changed later), connect it to the project,
then redeploy. Until then the shop works but image uploads in the admin are
refused with a message.

Good to know:

- Environment variable changes only reach new deployments: redeploy after
  changing one.
- After a change to `prisma/schema.prisma`, the hosted database needs the new
  migration too: `turso db shell print-shop < prisma/migrations/<name>/migration.sql`.
- Images are limited to 4 MB because Vercel refuses larger requests.
- Vercel's free Hobby plan is for personal, non-commercial use. Move to a paid
  plan before the shop takes real orders.

## Where things are

| Path                     | Contents                                                |
| ------------------------ | ------------------------------------------------------- |
| `src/app/(shop)`         | Storefront pages                                        |
| `src/components/shop`    | Storefront header, product cards, configurator, basket  |
| `src/server/shop.ts`     | Storefront database reads (cached, published only)      |
| `src/lib/shop.ts`        | Storefront types, price and basket helpers              |
| `src/lib/shop-content.ts`| Home page and footer wording                            |
| `src/app/admin`          | Admin pages                                             |
| `src/components/admin`   | Admin forms and the product editor                      |
| `src/server/catalog.ts`  | Admin database reads                                    |
| `src/server/actions`     | Database writes and basket pricing (server actions)     |
| `src/lib/validation.ts`  | Rules shared by the forms and the server                |
| `src/lib/config.ts`      | Shop name, currency and locale                          |
| `src/app/globals.css`    | Colours: admin (`--color-brand-*`) and storefront       |
| `prisma/schema.prisma`   | Data model                                              |
| `prisma/seed.ts`         | Admin account and sample catalog                        |
| `src/lib/db-adapter.ts`  | Chooses the local or hosted database driver             |
| `uploads/`               | Uploaded images when run locally (not committed)        |

## Commands

| Command              | Does                                                  |
| -------------------- | ----------------------------------------------------- |
| `npm run dev`        | Start the development server                          |
| `npm run build`      | Production build                                      |
| `npm run typecheck`  | TypeScript check                                      |
| `npm run lint`       | ESLint                                                |
| `npm run db:migrate` | Apply schema changes after editing `schema.prisma`    |
| `npm run db:seed`    | Create or reset the admin account, add sample data    |
| `npm run db:samples` | Add the sample items an existing catalog is missing   |
| `npm run db:studio`  | Browse the database                                   |

## Notes

- The database is SQLite (`prisma/dev.db`) so there is nothing to install.
  Deployed, the same schema runs on Turso, which is SQLite-compatible. The
  schema avoids SQLite-only features, so moving to Postgres later means
  changing the provider and adapter, not the models.
- Prisma is pinned to version 7. Version 8 is a rewrite with a different API.
- Money is stored as whole pence and percentages as basis points
  (1250 = 12.5%).
- Every admin read and write checks the session on the server, not only in
  `src/proxy.ts`.
