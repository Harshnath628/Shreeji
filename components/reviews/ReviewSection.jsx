import Stars from './Stars'
import ReviewForm from './ReviewForm'
import { getCustomer } from '@/lib/customer'
import { getProductReviews } from '@/lib/reviews'

/**
 * Everything a product page says about what people thought of a piece.
 *
 * When nothing has been published the page says so plainly and still offers
 * the form. An empty shop pretending to have a rating is worse than an
 * honest "nobody has written about this yet".
 */
export default async function ReviewSection({ productId, productHandle }) {
  const [reviews, customer] = await Promise.all([
    getProductReviews(productId),
    getCustomer(),
  ])

  const count = reviews.length
  const average = count
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10
    : 0

  // How many gave each number of stars, 5 down to 1.
  const spread = [5, 4, 3, 2, 1].map(n => ({
    n,
    many: reviews.filter(r => r.rating === n).length,
  }))

  return (
    <section id="reviews" className="field-deep grain relative scroll-mt-24 border-y border-gold-500/30">
      <div className="relative mx-auto max-w-[88rem] px-5 py-20 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow text-gold-400">What people say</p>
            <h2 className="mt-3 font-display text-[2rem] text-cream sm:text-[2.4rem]">
              {count ? 'Reviews' : 'No reviews yet'}
            </h2>

            {count > 0 ? (
              <>
                <div className="mt-6 flex items-center gap-4">
                  <span className="font-display text-[3rem] leading-none text-gold-200">{average}</span>
                  <span>
                    <Stars value={average} size="lg" />
                    <span className="mt-1 block text-[0.85rem] text-cream/65">
                      {count} {count === 1 ? 'review' : 'reviews'}
                    </span>
                  </span>
                </div>

                <ul className="mt-8 space-y-2">
                  {spread.map(({ n, many }) => (
                    <li key={n} className="flex items-center gap-3 text-[0.8rem] text-cream/60">
                      <span className="w-10 shrink-0">{n} star</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream/12">
                        <span className="block h-full rounded-full bg-gold-400"
                          style={{ width: `${count ? (many / count) * 100 : 0}%` }} />
                      </span>
                      <span className="w-6 shrink-0 text-right">{many}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-cream/70">
                Nobody has written about this piece yet. If you have it at home, yours would be
                the first — and the most useful thing on this page.
              </p>
            )}
          </div>

          <div className="space-y-6">
            {reviews.map(r => (
              <article key={r.id} className="card-on-dark rounded-2xl p-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Stars value={r.rating} />
                  <span className="text-[0.9rem] text-cream">{r.authorName}</span>
                  {r.verified && (
                    <span className="rounded-full border border-gold-400/45 px-2.5 py-0.5 text-[0.66rem] uppercase tracking-[0.14em] text-gold-200">
                      Verified buyer
                    </span>
                  )}
                  <ReviewDate value={r.publishedAt ?? r.createdAt} />
                </div>

                {r.title && (
                  <h3 className="mt-3 font-display text-[1.1rem] text-gold-200">{r.title}</h3>
                )}
                <p className="mt-2 whitespace-pre-line text-[0.94rem] leading-relaxed text-cream/80">
                  {r.body}
                </p>

                {r.reply && (
                  <div className="mt-5 border-l-2 border-gold-500/50 pl-5">
                    <p className="eyebrow text-gold-400">Shri Ji Collection</p>
                    <p className="mt-2 whitespace-pre-line text-[0.9rem] leading-relaxed text-cream/70">
                      {r.reply}
                    </p>
                  </div>
                )}
              </article>
            ))}

            <div className="pt-2">
              <ReviewForm productId={productId} productHandle={productHandle}
                signedIn={Boolean(customer)} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * The date a review went up.
 *
 * Built from `new Date(...)` rather than used as-is, because these rows come
 * back through unstable_cache, which stores its result as JSON: a Date goes
 * in and a string comes out. Calling toISOString on that string throws, and
 * it throws on the server, so the whole product page returns a 500 — which
 * is exactly what it did until a real review was published and looked at.
 */
function ReviewDate({ value }) {
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return (
    <time className="ml-auto text-[0.78rem] text-cream/45" dateTime={d.toISOString()}>
      {d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
    </time>
  )
}
