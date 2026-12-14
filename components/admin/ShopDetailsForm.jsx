'use client'

import { useActionState } from 'react'
import { saveShopDetailsAction } from '@/app/admin/actions'

const field =
  'mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 text-[0.93rem] outline-none focus:border-gold-500'

export default function ShopDetailsForm({ fields, values, ruleFields, rules }) {
  const [state, action, pending] = useActionState(saveShopDetailsAction, {})

  const groups = [
    ['The business', ['shop.tradingName', 'shop.legalName', 'shop.address', 'shop.gstin']],
    ['How customers reach you', ['shop.phone', 'shop.whatsapp', 'shop.email', 'shop.hours']],
    ['Required by law', ['shop.grievanceName', 'shop.grievanceEmail', 'shop.jurisdiction']],
    ['Social links', ['social.instagram', 'social.youtube', 'social.facebook']],
    ['Alerts', ['notify.email']],
  ]

  const money = paise => (Number(paise ?? 0) / 100).toString()

  return (
    <form action={action} className="mt-8 space-y-9">
      {groups.map(([title, keys]) => (
        <section key={title} className="rounded-[1.3rem] border border-line bg-shell p-6">
          <h2 className="font-display text-[1.25rem] text-plum-800">{title}</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {keys.map(k => {
              const f = fields[k]
              if (!f) return null
              return (
                <label key={k} className={`block ${f.long ? 'sm:col-span-2' : ''}`}>
                  <span className="eyebrow text-gold-700">{f.label}</span>
                  {f.hint && (
                    <span className="ml-2 text-[0.78rem] normal-case tracking-normal text-muted">
                      {f.hint}
                    </span>
                  )}
                  {f.long
                    ? <textarea name={k} rows={2} defaultValue={values[k] ?? ''} className={field} />
                    : <input name={k} defaultValue={values[k] ?? ''} className={field} />}
                </label>
              )
            })}
          </div>
        </section>
      ))}

      <section className="rounded-[1.3rem] border border-line bg-shell p-6">
        <h2 className="font-display text-[1.25rem] text-plum-800">Delivery and payment</h2>
        <p className="mt-1 text-[0.85rem] text-muted">
          These are what the checkout charges and what the shipping page tells customers. Changing
          one changes both.
        </p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {Object.entries(ruleFields).map(([k, f]) => (
            <label key={k} className="block">
              <span className="eyebrow text-gold-700">{f.label}</span>
              {f.hint && (
                <span className="ml-2 text-[0.78rem] normal-case tracking-normal text-muted">{f.hint}</span>
              )}
              {f.type === 'bool' ? (
                <span className="mt-2 flex items-center gap-2">
                  <input type="checkbox" name={k} defaultChecked={!!rules[k]}
                    className="h-4 w-4 accent-[var(--gold-500,#b9933f)]" />
                  <span className="text-[0.9rem] text-ink/80">Offered at checkout</span>
                </span>
              ) : (
                <input name={k} type="number" min="0" step={f.type === 'money' ? '1' : '1'}
                  defaultValue={f.type === 'money' ? money(rules[k]) : String(rules[k] ?? '')}
                  className={field} />
              )}
            </label>
          ))}
        </div>
      </section>

      {state?.error && (
        <p role="alert" className="rounded-2xl bg-plum-900/5 px-4 py-3 text-[0.9rem] text-plum-800">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p className="rounded-2xl border border-gold-500/40 bg-cream px-4 py-3 text-[0.9rem] text-plum-800">
          Saved. The policy pages and the footer show these straight away.
        </p>
      )}

      <button type="submit" disabled={pending}
        className="btn-gold rounded-full px-8 py-3.5 text-[0.78rem] uppercase tracking-[0.18em] text-white disabled:opacity-60">
        {pending ? 'Saving…' : 'Save details'}
      </button>
    </form>
  )
}
