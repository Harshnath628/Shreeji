import { prisma } from '@/lib/prisma'
import { deleteMessageAction, setMessageStatusAction } from '@/app/admin/actions'

export const dynamic = 'force-dynamic'

const when = d => new Date(d).toLocaleString('en-IN',
  { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export default async function Messages({ searchParams }) {
  const { status } = await searchParams
  const where = ['NEW', 'READ', 'REPLIED'].includes(status) ? { status } : {}

  const [messages, counts] = await Promise.all([
    prisma.contactMessage.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200 }),
    prisma.contactMessage.groupBy({ by: ['status'], _count: true }),
  ])
  const countOf = s => counts.find(c => c.status === s)?._count ?? 0

  return (
    <>
      <h1 className="font-display text-[2rem] text-plum-800">Messages</h1>
      <p className="mt-2 text-[0.92rem] text-muted">
        Everything sent through the contact form. Nothing here is lost if an email is missed.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {[['', 'All'], ['NEW', `New (${countOf('NEW')})`], ['READ', 'Read'], ['REPLIED', 'Replied']]
          .map(([value, label]) => (
            <a key={label} href={value ? `/admin/messages?status=${value}` : '/admin/messages'}
              className={`rounded-full border px-4 py-1.5 text-[0.82rem] transition ${
                (status ?? '') === value
                  ? 'border-gold-500 bg-cream text-plum-800'
                  : 'border-line text-ink/70 hover:border-gold-500/60'}`}>
              {label}
            </a>
          ))}
      </div>

      {messages.length === 0 ? (
        <p className="mt-10 rounded-[1.3rem] border border-line bg-shell p-8 text-[0.95rem] text-muted">
          No messages yet. When someone writes through the contact page, it appears here.
        </p>
      ) : (
        <ul className="mt-7 space-y-4">
          {messages.map(m => (
            <li key={m.id} className={`rounded-[1.3rem] border bg-shell p-6 ${
              m.status === 'NEW' ? 'border-gold-500/50' : 'border-line'}`}>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-display text-[1.15rem] text-plum-800">{m.name}</span>
                <a href={`tel:${m.phone}`} className="text-[0.88rem] text-plum-700 underline">{m.phone}</a>
                {m.email && <a href={`mailto:${m.email}`} className="text-[0.88rem] text-plum-700 underline">{m.email}</a>}
                <span className="ml-auto text-[0.8rem] text-muted">{when(m.createdAt)}</span>
              </div>

              {m.topic && <p className="mt-1 text-[0.82rem] text-muted">About: {m.topic}</p>}

              <p className="mt-3 whitespace-pre-wrap text-[0.95rem] leading-relaxed text-ink/85">
                {m.message}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {['NEW', 'READ', 'REPLIED'].filter(s => s !== m.status).map(s => (
                  <form key={s} action={setMessageStatusAction}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="status" value={s} />
                    <button className="rounded-full border border-line px-4 py-1.5 text-[0.8rem] text-plum-800 transition hover:border-gold-500/60 hover:bg-cream">
                      Mark {s.toLowerCase()}
                    </button>
                  </form>
                ))}
                <span className="text-[0.78rem] uppercase tracking-[0.14em] text-muted">{m.status}</span>

                <form action={deleteMessageAction.bind(null, m.id)} className="ml-auto">
                  <button className="text-[0.78rem] text-muted underline hover:text-plum-700">
                    Delete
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
