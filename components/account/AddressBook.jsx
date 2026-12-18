'use client'

import { useActionState, useState } from 'react'
import { Button, Field, FormError, FormOk, inputCls } from '@/components/ui'
import { deleteAddressAction, saveAddressAction } from '@/app/(storefront)/account/actions'

export default function AddressBook({ addresses }) {
  const [editing, setEditing] = useState(null) // an address, or 'new', or null

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">
      <div>
        {addresses.length === 0 ? (
          <div className="card-edge rounded-2xl bg-cream px-6 py-8">
            <p className="text-[0.95rem] leading-relaxed text-ink/75">
              No addresses saved yet. Save one and the checkout will fill itself in.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {addresses.map(a => (
              <li key={a.id} className="card-edge rounded-2xl bg-cream p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-display text-[1.1rem] text-plum-800">
                      {a.fullName}
                      {a.label && <span className="ml-2 text-[0.75rem] uppercase tracking-[0.14em] text-muted">{a.label}</span>}
                    </p>
                    {a.isDefault && (
                      <p className="mt-1 text-[0.72rem] uppercase tracking-[0.14em] text-gold-700">Default</p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-4 text-[0.8rem]">
                    <button type="button" onClick={() => setEditing(a)}
                      className="text-plum-700 underline-offset-4 hover:underline">
                      Edit
                    </button>
                    <form action={deleteAddressAction}>
                      <input type="hidden" name="id" value={a.id} />
                      <button type="submit" className="text-muted underline-offset-4 hover:underline">
                        Remove
                      </button>
                    </form>
                  </div>
                </div>
                <address className="mt-3 text-[0.9rem] not-italic leading-relaxed text-ink/75">
                  {a.addressLine1}<br />
                  {a.addressLine2 && <>{a.addressLine2}<br /></>}
                  {a.landmark && <>Near {a.landmark}<br /></>}
                  {a.city}, {a.state} {a.pincode}<br />
                  {a.phone}
                </address>
              </li>
            ))}
          </ul>
        )}

        {editing !== 'new' && (
          <Button as="button" type="button" variant="outline" className="mt-6"
            onClick={() => setEditing('new')}>
            Add an address
          </Button>
        )}
      </div>

      {editing && (
        <AddressForm
          key={editing === 'new' ? 'new' : editing.id}
          address={editing === 'new' ? null : editing}
          onDone={() => setEditing(null)} />
      )}
    </div>
  )
}

function AddressForm({ address, onDone }) {
  const [state, action, pending] = useActionState(saveAddressAction, {})

  return (
    <form action={action} className="card-edge h-fit rounded-2xl bg-cream p-7">
      <h2 className="font-display text-[1.35rem] text-plum-800">
        {address ? 'Edit address' : 'New address'}
      </h2>

      {address && <input type="hidden" name="id" value={address.id} />}

      <div className="mt-5 space-y-4">
        <FormError>{state?.error}</FormError>
        {state?.ok && <FormOk>Saved.</FormOk>}

        <Field label="Label" hint="Home, Office — anything that helps you tell them apart.">
          <input name="label" defaultValue={address?.label ?? ''} className={inputCls} />
        </Field>

        <Field label="Name on the parcel">
          <input name="fullName" defaultValue={address?.fullName ?? ''} required className={inputCls} />
        </Field>

        <Field label="Mobile number">
          <input name="phone" type="tel" inputMode="numeric" defaultValue={address?.phone ?? ''}
            required className={inputCls} />
        </Field>

        <Field label="House and street">
          <input name="addressLine1" defaultValue={address?.addressLine1 ?? ''} required className={inputCls} />
        </Field>

        <Field label="Area or colony">
          <input name="addressLine2" defaultValue={address?.addressLine2 ?? ''} className={inputCls} />
        </Field>

        <Field label="Landmark" hint="Optional, but couriers here do use it.">
          <input name="landmark" defaultValue={address?.landmark ?? ''} className={inputCls} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="City">
            <input name="city" defaultValue={address?.city ?? ''} required className={inputCls} />
          </Field>
          <Field label="State">
            <input name="state" defaultValue={address?.state ?? ''} required className={inputCls} />
          </Field>
        </div>

        <Field label="PIN code">
          <input name="pincode" inputMode="numeric" pattern="\d{6}" maxLength={6}
            defaultValue={address?.pincode ?? ''} required className={inputCls} />
        </Field>

        <label className="flex items-center gap-3 text-[0.9rem] text-ink/80">
          <input type="checkbox" name="isDefault" defaultChecked={address?.isDefault ?? false}
            className="h-4 w-4 accent-[#751a56]" />
          Use this one by default
        </label>

        <div className="flex gap-3 pt-1">
          <Button as="button" type="submit" disabled={pending}>
            {pending ? 'Saving…' : 'Save address'}
          </Button>
          <Button as="button" type="button" variant="ghost" onClick={onDone}>
            Close
          </Button>
        </div>
      </div>
    </form>
  )
}
