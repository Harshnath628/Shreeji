# Shreeji Collection — storefront

Front-end prototype for the Shreeji Collection online store (Laddu Gopal poshak,
mukut and shringar accessories).

## Run it

```
npm install
npm run dev      # http://localhost:5190
npm run build    # production build into dist/
```

## Stack

React 19 + Vite + Tailwind v4, React Router. No backend yet — cart and wishlist
live in `localStorage`.

## What is built

| Page | Path | Notes |
| --- | --- | --- |
| Home | `/` | Arch hero, size finder, featured edit, colour browser, occasions, story, reviews, packing |
| Shop | `/shop` | Filter by category, Laddu Gopal size, colour, occasion, price; sort; URL-driven |
| Product | `/product/:id` | Gallery, colour and size variants, quantity, accordions, related |
| Collections | `/collections` | Category and occasion landing |
| About | `/about` | Brand story |
| Contact | `/contact` | Enquiry form (not wired) and size guide |
| Shop manager | `/admin` | Working demo of adding and editing stock |

Cart drawer, wishlist, free-shipping threshold and mobile nav work across all pages.

## Shop manager (`/admin`)

A demonstration of how the client would add stock, built to be used on a phone.
It is linked discreetly from the footer, has no login, and is not a real back office.

- Photos are picked from the camera roll, centre-cropped to a square and shrunk to
  1000px in the browser (`src/lib/image.js`) — no upload, no server.
- Name, category, price, cut price, stock, sizes, colours, occasion, description,
  what's included and care notes.
- Saving puts the item straight into the shop; it can then be edited or deleted.
- The eight sample items can be switched on and off to show unpublishing.

Everything is stored in `localStorage` on that one device. The point is to let the
client feel the workflow and tell us what is missing before any of it is built properly —
in particular whether they want to type this themselves on a phone, work from a
spreadsheet, or hand photos to someone else.

## Repository layout

| Folder | What it is |
| --- | --- |
| `app/` | Next.js App Router — routes, layouts and metadata |
| `views/`, `components/`, `store/` | The UI, carried over unchanged from the React prototype |
| `prisma/` | Database schema and seed |
| `lib/products.js` | Catalogue queries. Maps database rows to the shape the views expect |
| `theme/` | A Shopify theme on Dawn 16.2.0, **parked**. Kept in case the client reverses the platform decision |
| `assets/` | Original photography and the supplied logo, untouched |
| `docs/` | Client questionnaire, project brief, remaining work |

Platform decision: **custom build**, December 2026. Shopify was chosen first and
then set aside at the client's request. The shop is Next.js on Vercel with
Postgres, its own admin, and Razorpay plus cash on delivery.

## Running it

```
npm install
cp .env.example .env     # fill in DATABASE_URL and SESSION_SECRET
npm run db:push          # create the tables
npm run db:seed          # load the catalogue
npm run dev              # http://localhost:5190
```

Do not run `next build` while `next dev` is running — they share `.next` and
the dev server breaks with `Cannot find module './356.js'`. If that happens,
stop the server, `rm -rf .next`, and start again.

## Taking payment

Two ways, and the shop decides which to offer by whether the keys exist.

**Cash on delivery** writes a confirmed order immediately and collects at the
door. **Online** goes through Razorpay: card, UPI, netbanking, wallet. There is
no cash-handling fee on an online order, so it is cheaper for the customer,
which is the gentlest way to push people towards the method that is also
settled before the parcel leaves.

With `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` unset, the checkout shows cash
alone and Razorpay's script is never loaded. Nothing has to be switched off.

### The order of events, and why

1. The basket is priced **on the server**. The browser sends handles, sizes and
   quantities, never a price.
2. Razorpay is asked for a payment order **first**, before anything of ours is
   written. If that call fails there is nothing to unwind and no stock has
   moved.
3. Our order is written as `PENDING` and **the stock is taken**. Reserving
   before charging means the shop can never take money for a piece it has
   already sold to somebody else — the opposite order would make that routine.
4. The payment window opens. On success Razorpay hands the browser a
   signature, which goes back to the server and is checked against the key
   secret. Only then does the order become `CONFIRMED`.
5. `/api/razorpay/webhook` does the same thing independently, because the
   browser cannot be relied on at that exact moment: the payment succeeds, the
   phone loses signal, the tab closes. Settling is idempotent — on a good day
   both paths report the same payment a second apart and the second changes
   nothing.
6. An order that is never paid for gives its stock back after 20 minutes. That
   happens on the way into a checkout and on the orders screen, not on a
   schedule, so there is no cron to configure or forget.

A signature proves a payment belongs to an order. It does not prove the amount,
so the amount is checked separately — against Razorpay's own record of the
payment in the browser path, and against the webhook's own payload in the
other.

## Where the data comes from

The storefront reads Postgres. `(storefront)/layout.jsx` fetches the active
catalogue once per request and hands it to `StoreProvider`, so every view keeps
using `useStore()` exactly as it did before the database existed.

Product pages are pre-rendered from the database at build time
(`generateStaticParams`) and carry Product structured data, so search engines
get the price and stock status.

**The admin screen is still on browser storage** and the prototype catalogue.
It is the next thing to be rebuilt against the database, behind a login.

## Design tokens

Defined in `src/index.css` under `@theme`.

- Lavender field `--color-lilac-*` for hero and feature bands
- Cream `--color-cream` / `--color-shell` as the base surface
- Plum `--color-plum-*` for headings, gold `--color-gold-*` for accents and buttons
- Night `--color-night-*` for the celestial band
- Playfair Display (display), Jost (body), Cormorant Garamond italic (tagline)

## Atmosphere and motion

Everything is CSS, drawn in SVG, animating only `transform` and `opacity`. No motion
library, no images used as decoration.

`src/components/Motifs.jsx` — temple arch, halo (a prabhavali of 48 turning rays),
lotus, falling petals, drifting bokeh, stars, crescent, scalloped band edges, filigree
corners.

`src/components/Reveal.jsx` — `Reveal` fades and lifts a block the first time it is
scrolled to (IntersectionObserver, fires once); `useParallax` gives the hero its
pointer-driven depth, and switches itself off on touch devices.

Named effects in `index.css`: `levitate` (the hero medallion floats, with a shadow
that breathes under it), `ripple` (rings pushing out from behind it), `halo-spin`,
`petalFall`, `twinkle`, `aurora` (the lavender light drifts), `shimmer-gold` (a slow
sheen across display words), `marquee` (the tagline ribbon), and `.aura` (a coloured
bloom behind a product on hover).

**Everything above is disabled under `prefers-reduced-motion: reduce`** — animations
and transitions collapse to nothing and revealed blocks render in place. The admin
screen is deliberately left plain; it is a work tool, not a shopfront.

## Images

`public/images/` is generated from `assets/`. Every original the client sent is kept
untouched in `assets/products/`; nothing in `assets/` is overwritten by the build.

- The logo was cut out of its cream background with a feathered alpha matte, giving
  `logo-mark.png` (emblem, used in the header), `logo-full.png` (with the tagline banner,
  used in the footer) and `favicon.png`. It sits correctly on both cream and lavender.
- The watermark was painted out of the hero and card versions of the rani pink poshak.
- The owner's raw phone photos were cropped to the product and padded out to a square
  on the card's own white, so the surrounding table and fabric do not appear.

Products with a `byColour` map in `src/data/catalog.js` swap the main photograph when a
colour is selected on the product page — the lotus haar (5 colours) and the kundan set
(3 colours) both work this way. The admin screen cannot set per-colour photos yet.

## Placeholder content — replace before launch

- All prices, stock counts, product names and descriptions
- The three reviews on the home page and the "9 yrs" figure
- A vector (SVG/AI) of the logo is still worth asking for — the supplied file is a raster
- Contact form and newsletter are not connected
- Checkout button is not wired to any payment provider
- The shop manager has no login and keeps data on one device only

## Still to decide (waiting on the client questionnaire)

Catalogue size, who adds products and how, stock tracking, payment methods,
delivery rules, returns policy, GST and wholesale pricing. See `docs/project-brief.md`.

## The shop manager

`/admin` is behind a sign-in. There are no accounts until you make one, and the
first one is made from the command line so that no password is ever typed into
a web page that anyone could reach:

PowerShell:

```powershell
$env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="a long passphrase"; npm run db:seed
```

bash:

```bash
ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="a long passphrase" npm run db:seed
```

Pick a passphrase of at least ten characters; the seed refuses anything shorter.
It is hashed with bcrypt before it is stored, so the database never holds the
password itself. Close that shell afterwards, so the password does not linger in its history.

Sessions are rows in the `Session` table and the browser cookie holds a random
token whose SHA-256 is what gets stored, so reading the database does not let
anyone sign in. Deleting a row signs that browser out immediately.

What the manager can do today: add and edit items, set which size and colour
combinations actually exist along with their prices and stock, attach photos by
web address, and move items between draft, on sale and archived. Deleting an
item that has never been ordered removes it; deleting one that has been ordered
archives it instead, so order history keeps its products.

The orders screen is built but will stay empty until checkout exists.
