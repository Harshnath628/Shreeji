# Shreeji Collection — Project Brief (working notes)

**Client:** Shreeji Collection
**Tagline (from logo):** सेवा भी, श्रद्धा भी, सुंदर श्रृंगार भी।
**Logo:** supplied 12 Dec 2026 — `assets/brand/shreeji-collection-logo-original.jpg`.
Maroon and gold Devanagari श्री जी with a bansuri, peacock feather, lotus and a
tagline banner. Cut out of its cream background for web use.
**Business:** Laddu Gopal / Thakur Ji poshak, mukut and shringar accessories, deity jewellery.
**Status:** Requirements not yet gathered. Questionnaire sent to client.

## What we know so far

- E-commerce store, devotional / Sanatan Dharma theme.
- Must be fully functional (catalogue, cart, orders), front end quality is the priority.
- Client has supplied a homepage reference they want the site to look like.

## Design direction (from client's reference)

See `assets/design-reference/homepage-hero-reference.webp`.

- Palette: soft lilac / lavender background, deep purple for headings, gold for buttons and accents, warm cream header.
- Mood: premium, soft, elegant — not a loud festive bazaar.
- Type: high-contrast serif display headings, clean sans for body, italic serif for the tagline line.
- Motifs: double gold temple arch framing the product, peacock feathers, soft bokeh light particles.
- Hero pattern: left text column (eyebrow label, big serif headline, short paragraph, tagline, two buttons — one solid gold, one outlined) with a circular product shot on the right.
- Nav: Home, Shop, Collections, New Arrivals, About Us, Contact + search, wishlist, account, cart icons.

## Product photography — current state

Two very different tiers exist, which tells us a lot about the workflow:

- `assets/products/raw-photos/` — owner's own phone photos, shot flat on a grey sofa/ironing surface with household fabric in frame. Usable as source material but not as listing images.
- `assets/products/edited-listing/` — properly finished listing images: clean cream background, logo watermark top-left, peacock feather and cherry-blossom props, consistent square crop.

**Implication:** someone is already producing polished listing images. Need to confirm who does this, whether every product gets this treatment, and whether the client can keep it up as the catalogue grows — this directly affects how products get added to the site.

## Product types seen so far

- Poshak (velvet, heavily embellished with pearls, stones and zari) — turquoise, rani pink seen.
- Mukut / pagdi with peacock sequin work, kundan and pearl jhumar.
- Bead necklace + bangle sets, sold in a colour range (8 colours: yellow, green, sky blue, navy, orange, rani, saffron, red).
- Lotus pendant moti haar — three strands of pearl and cut glass with an enamelled lotus and crystal drop,
  photographed in 5 colours (rani, baby pink, emerald, blue, orange).
- Kundan necklace sets — necklace, maang tikka, matha patti and earrings, photographed in 3 colours
  (multicolour, clear crystal, red).

So: colour variants and size variants are confirmed, not just likely. Two of the three jewellery lines
are one design sold across a colour range, which is the single most important thing the catalogue
structure has to handle well — one product with colour variants, not eight separate products.
Each colour has its own photograph, so the product page swaps the picture when a colour is chosen.

## Open questions

All covered in `client-questionnaire-short.md` — the version actually sent to the client.
Key ones to watch for in their answers: who adds products, whether photos get edited in-house, number of SKUs, size/colour variant handling, COD vs online payment, delivery coverage.

## Folder map

```
shreeji-collection/
├── assets/                     source material, untouched
│   ├── brand/                  the supplied logo, original resolution
│   ├── design-reference/       look-and-feel reference from the client
│   └── products/
│       ├── raw-photos/         client's own shots
│       └── edited-listing/     finished listing images
├── docs/
│   ├── project-brief.md            (this file)
│   ├── client-questionnaire-short.md  sent to the client
│   └── client-questionnaire-long.md   fuller version, kept for reference
├── public/images/              web-ready images generated from assets/
├── src/                        React storefront (see README.md)
└── README.md
```

## Front end — built 11 Dec 2026

React + Vite + Tailwind storefront with Home, Shop, Product, Collections, About and
Contact, plus a working cart drawer and wishlist. Run with `npm run dev`.
Everything commercial (prices, stock, reviews, policies) is placeholder until the
questionnaire comes back. Details in `README.md`.

A shop manager at `/admin` demonstrates adding stock from a phone. Updated 12 Dec 2026
with the lotus haar and kundan set photographs — 10 products now.
