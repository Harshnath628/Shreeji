# Shreeji Collection — what is left to reach a live shop

Written 12 Dec 2026. Status of the prototype at that date: a complete, polished
front end with no backend of any kind.

---

## 1. What exists today

| Area | State |
| --- | --- |
| Design, pages, responsive layout | Done |
| Catalogue browsing, filters, sort | Done (reads a JS file) |
| Product page, colour/size variants | Done |
| Cart, wishlist | Done, but stored in the browser only |
| Shop manager (`/admin`) | Demonstration only — browser storage, no login |
| Logo, brand, imagery | Done |

Nothing is stored on a server. Clear the browser and the cart, wishlist and any
added products are gone.

---

## 2. The decision that changes everything

**Custom build vs. a hosted platform.** This has to be settled before anything else,
because it determines most of the work below.

**Option A — Shopify (recommended for this client.)**
The current design is rebuilt as a Shopify theme. Shopify then supplies payments,
orders, inventory, discounts, taxes, abandoned-cart email, the admin app, PCI
compliance and hosting. The owner gets a real phone app for orders and stock.
Cost is a monthly fee plus transaction charges.
Trade-off: monthly cost forever, and some layout freedom is given up inside
Shopify's product/checkout structure.

**Option B — Keep the custom front end and build a backend.**
Everything in section 3 has to be built, secured and maintained by us: database,
admin with authentication, payment integration, order handling, email, backups.
Trade-off: no monthly platform fee and total design freedom, but far more build
time, and the client depends on a developer for any change for the life of the site.

**Option C — WooCommerce.** Middle ground. Cheaper than Shopify monthly, but the
client ends up maintaining WordPress, plugins and security updates.

Given a small devotional business where the owner will run the shop from a phone,
**Option A is the honest recommendation.** Option B is the right answer only if the
client wants something a platform genuinely cannot do, or if monthly fees are the
deciding constraint.

---

## 3. What is missing — on any path

### Catalogue and content
- The real product list. Today there are 10 placeholder items built from 13 photos.
- Real prices, real stock counts, real descriptions.
- Photographs of everything not yet shot, in a consistent style.
- Product copy for each item.
- The size chart confirmed against how the client actually numbers Laddu Gopal sizes.

### Commerce core
- **Checkout.** The button does nothing today. Needs address capture, delivery method,
  order summary, and the actual payment step.
- **Payments.** Razorpay, PhonePe or Cashfree for UPI, cards and netbanking. Cash on
  delivery if the client wants it, which also needs a COD-eligible-pincode rule.
- **Orders.** Stored somewhere permanent, with a number, a status, and a history.
- **Stock.** Decremented on purchase so two people cannot buy the same single piece.
- **Shipping.** Rates by weight or by zone, free-shipping threshold, pincode
  serviceability, and a courier integration (Shiprocket, Delhivery or similar) for
  labels and tracking.
- **Taxes and invoicing.** GST-compliant invoice with HSN codes, if the client is
  GST-registered.
- **Returns.** A stated policy and a way to process one.

### Customer-facing gaps
- **Accounts.** The account icon in the header does nothing. Needed for order history,
  saved addresses and a wishlist that survives a new device.
- **Search.** The search icon is decorative. Needs real product search.
- **Order confirmation and updates.** Email and/or WhatsApp on order, dispatch and
  delivery.
- **Contact form and newsletter.** Both are inert; nothing is sent anywhere.
- **Reviews.** The three on the home page are written placeholders. Real reviews need
  collecting and moderating.

### Admin, for real
- Login, with the owner and staff on separate accounts.
- Products stored on a server, not a browser, with per-colour photo support (the
  current demo cannot do this, and the client's range is sold by colour).
- An order screen: new orders, mark as packed, mark as shipped, add tracking.
- Image upload to proper storage rather than into the page.

### Trust and legal
- Privacy policy, terms of sale, shipping policy, returns policy, and contact details
  with a real address. **All five footer "Help" links currently point at `/contact`.**
- Cookie/consent notice if any analytics are added.
- Razorpay and similar providers require these pages before they will activate an account.

### Launch infrastructure
- Domain name and hosting.
- HTTPS certificate.
- Business email on the domain.
- Page titles and descriptions per page, Open Graph images, sitemap, robots.txt —
  only the home page has a description today.
- Analytics, and Google Search Console.
- Backups.
- A test order placed end to end with real money before announcing anything.

---

## 4. Rough sequence

1. Client answers the questionnaire (`client-questionnaire-short.md`).
2. Platform decision (section 2).
3. Real catalogue assembled — photos, prices, stock, copy. *This is usually the
   slowest step and it depends entirely on the client, not on us.*
4. Commerce core: checkout, payments, orders, shipping.
5. Admin and notifications.
6. Legal pages, SEO, analytics.
7. Test orders, then launch.

Steps 1 and 3 are the real schedule. Everything else is predictable work.

---

## 5. Blocked on the client

Nothing below can be decided by us:

- Catalogue size and how products get added
- COD or prepaid or both
- Who delivers, and what is charged for delivery
- Whether returns are accepted, and on what
- GST registration status, and whether wholesale pricing is needed
- Delivery area: India only, or international
- Budget and whether a monthly platform fee is acceptable
- Target launch date, and whether a festival is being aimed at
