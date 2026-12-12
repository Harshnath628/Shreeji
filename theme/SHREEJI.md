# Shreeji Collection — theme

Built on **Shopify Dawn v16.2.0** (MIT). Dawn is kept intact; the brand sits on
top of it, so Shopify's updates to Dawn can still be merged in later.

## What has been changed from stock Dawn

| File | Change |
| --- | --- |
| `config/settings_data.json` | Replaced the Dawn preset with a **Shreeji** preset: five brand colour schemes, Playfair Display headings, rounded cards and pills, gold buttons, cart as a drawer |
| `assets/shreeji-brand.css` | New. The whole brand layer — palette, Jost and Cormorant Garamond, gold buttons, card hover, the lilac aurora, the night band, the motion system |
| `layout/theme.liquid` | One line, loading the brand stylesheet after `base.css` |
| `assets/logo-*.png`, `favicon.png` | The logo, cut out of its cream background |

Nothing else has been touched.

## Colour schemes

Pick these per section in the theme editor.

| Scheme | Use |
| --- | --- |
| 1 | Cream — the default page surface |
| 2 | Warm cream — cards |
| 3 | **Lilac field** — hero and feature bands. Carries the drifting aurora |
| 4 | Deep plum — ribbons and accents |
| 5 | **Night** — the celestial band |

## Helper classes

Add these in a rich-text or custom-liquid block.

- `shreeji-accent` — the italic Cormorant tagline voice
- `shreeji-shimmer` — a slow gold sheen across one display word
- `shreeji-levitate` — a slow float, for a hero image
- `shreeji-halo` — a very slow rotation, for a halo graphic

## Getting it onto a store

**Option A — zip upload.** Zip the contents of this folder (not the folder
itself) and in Shopify go to Online Store → Themes → Add theme → Upload zip.

**Option B — Shopify CLI**, which also gives a live local preview:

```
npm install -g @shopify/cli@latest
cd theme
shopify theme dev --store your-store.myshopify.com
```

## Still to set in the theme editor, on the store

These need a store and cannot be set from files:

- Upload the logo (Theme settings → Logo) — `assets/logo-mark.png`
- Upload the favicon — `assets/favicon.png`
- Build the home page sections
- Navigation menus
- Social links
