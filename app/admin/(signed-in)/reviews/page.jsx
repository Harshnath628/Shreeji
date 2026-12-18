import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { deleteReviewAction, setReviewStatusAction } from '@/app/admin/actions'
import ReplyBox from './ReplyBox'

export const dynamic = 'force-dynamic'

const when = d => new Date(d).toLocaleString('en-IN',
  { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

const LABEL = { PENDING: 'Waiting', PUBLISHED: 'On the site', REJECTED: 'Rejected' }

export default async function Reviews({ searchParams }) {
  const { status } = await searchParams
  const where = ['PENDING', 'PUBLISHED', 'REJECTED'].includes(status) ? { status } : {}

  const [reviews, counts] = await Promise.all([
    prisma.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: { product: { select: { title: true, handle: true } } },
    }),
    prisma.review.groupBy({ by: ['status'], _count: true }),
  ])
  const countOf = s => counts.find(c => c.status === s)?._count ?? 0

  return (
    <>
      <h1 className="font-display text-[2rem] text-plum-800">Reviews</h1>
      <p className="mt-2 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
        Nothing a customer writes appears on the shop until you publish it here. A review you
        reject stays in this list but is never shown to anyone.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          ['', 'All'],
          ['PENDING', `Waiting (${countOf('PENDING')})`],
          ['PUBLISHED', `On the site (${countOf('PUBLISHED')})`],
          ['REJECTED', 'Rejected'],
        ].map(([value, label]) => (
          <a key={label} href={value ? `/admin/reviews?status=${value}` : '/admin/reviews'}
            className={`rounded-full border px-4 py-1.5 text-[0.82rem] transition ${
              (status ?? '') === value
                ? 'border-gold-500 bg-cream text-plum-800'
                : 'border-line text-ink/70 hover:border-gold-500/60'}`}>
            {label}
          </a>
        ))}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-10 rounded-[1.3rem] border border-line bg-shell p-8 text-[0.95rem] text-muted">
          Nothing here yet. When someone writes a review on a product page it lands in this list,
          waiting for you.
        </p>
      ) : (
        <ul className="mt-7 space-y-4">
          {reviews.map(r => (
            <li key={r.id} className={`rounded-[1.3rem] border bg-shell p-6 ${
              r.status === 'PENDING' ? 'border-gold-500/50' : 'border-line'}`}>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-display text-[1.15rem] text-plum-800">{r.authorName}</span>
                <span className="text-gold-600" aria-label={`${r.rating} out of 5`}>
                  {'★'.repeat(r.rating)}<span className="text-gold-500/30">{'★'.repeat(5 - r.rating)}</span>
                </span>
                {r.verified && (
                  <span className="rounded-full border border-gold-500/50 px-2.5 py-0.5 text-[0.68rem] uppercase tracking-[0.12em] text-gold-700">
                    Verified buyer
                  </span>
                )}
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-[0.72rem] uppercase tracking-[0.12em] text-muted">
                  {LABEL[r.status]}
                </span>
                <span className="ml-auto text-[0.8rem] text-muted">{when(r.createdAt)}</span>
              </div>

              <p className="mt-1 text-[0.84rem] text-muted">
                On{' '}
                <Link href={`/product/${r.product.handle}`} className="text-plum-700 underline">
                  {r.product.title}
                </Link>
                {r.phone && <> · {r.phone}</>}
                {r.email && <> · {r.email}</>}
              </p>

              {r.title && (
                <p className="mt-3 font-display text-[1.05rem] text-plum-800">{r.title}</p>
              )}
              <p className="mt-2 whitespace-pre-wrap text-[0.95rem] leading-relaxed text-ink/85">
                {r.body}
              </p>

              <ReplyBox id={r.id} reply={r.reply ?? ''} />

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {['PUBLISHED', 'PENDING', 'REJECTED'].filter(s => s !== r.status).map(s => (
                  <form key={s} action={setReviewStatusAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value={s} />
                    <button className={`rounded-full border px-4 py-1.5 text-[0.8rem] transition ${
                      s === 'PUBLISHED'
                        ? 'border-gold-500 bg-cream text-plum-800 hover:bg-gold-100'
                        : 'border-line text-plum-800 hover:border-gold-500/60 hover:bg-cream'}`}>
                      {s === 'PUBLISHED' ? 'Publish' : s === 'PENDING' ? 'Take down' : 'Reject'}
                    </button>
                  </form>
                ))}
                <form action={deleteReviewAction} className="ml-auto">
                  <input type="hidden" name="id" value={r.id} />
                  <button className="text-[0.8rem] text-muted underline-offset-4 hover:underline">
                    Delete for good
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
