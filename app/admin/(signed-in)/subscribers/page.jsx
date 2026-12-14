import { prisma } from '@/lib/prisma'
import { removeSubscriberAction } from '@/app/admin/actions'

export const dynamic = 'force-dynamic'

const when = d => new Date(d).toLocaleDateString('en-IN',
  { day: 'numeric', month: 'short', year: 'numeric' })

export default async function Subscribers() {
  const people = await prisma.subscriber.findMany({
    orderBy: { createdAt: 'desc' },
    take: 500,
  })
  const active = people.filter(p => !p.unsubscribedAt)

  return (
    <>
      <h1 className="font-display text-[2rem] text-plum-800">WhatsApp list</h1>
      <p className="mt-2 text-[0.92rem] text-muted">
        {active.length} {active.length === 1 ? 'person has' : 'people have'} asked to hear about new
        collections. Only message people on this list — that consent is the whole record.
      </p>

      {people.length === 0 ? (
        <p className="mt-10 rounded-[1.3rem] border border-line bg-shell p-8 text-[0.95rem] text-muted">
          Nobody has joined yet. The sign-up sits in the footer of every page.
        </p>
      ) : (
        <>
          <div className="mt-7 overflow-hidden rounded-[1.3rem] border border-line">
            <table className="w-full text-[0.92rem]">
              <thead>
                <tr className="bg-cream text-left">
                  <th className="px-5 py-3 font-medium text-plum-800">Number</th>
                  <th className="px-5 py-3 font-medium text-plum-800">Joined</th>
                  <th className="px-5 py-3 font-medium text-plum-800">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {people.map((p, i) => (
                  <tr key={p.id} className={i % 2 ? 'bg-cream/40' : 'bg-shell'}>
                    <td className="px-5 py-3 text-ink/85">{p.phone}</td>
                    <td className="px-5 py-3 text-muted">{when(p.createdAt)}</td>
                    <td className="px-5 py-3 text-muted">
                      {p.unsubscribedAt ? `Left ${when(p.unsubscribedAt)}` : 'On the list'}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {!p.unsubscribedAt && (
                        <form action={removeSubscriberAction.bind(null, p.id)}>
                          <button className="text-[0.8rem] text-muted underline hover:text-plum-700">
                            Take off
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <details className="mt-6">
            <summary className="cursor-pointer text-[0.88rem] text-plum-700">
              Copy the numbers for a broadcast
            </summary>
            <textarea readOnly rows={5}
              className="mt-3 w-full rounded-2xl border border-line bg-shell px-4 py-3 font-mono text-[0.82rem]"
              value={active.map(p => p.phone).join(', ')} />
          </details>
        </>
      )}
    </>
  )
}
