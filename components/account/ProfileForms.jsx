'use client'

import { useActionState } from 'react'
import { Button, Field, FormError, FormOk, inputCls } from '@/components/ui'
import { changePasswordAction, updateProfileAction } from '@/app/(storefront)/account/actions'

export function ProfileForm({ customer }) {
  const [state, action, pending] = useActionState(updateProfileAction, {})
  return (
    <form action={action} className="mt-5 space-y-4">
      <FormError>{state?.error}</FormError>
      {state?.ok && <FormOk>Saved.</FormOk>}

      <Field label="Your name">
        <input name="name" defaultValue={customer.name} required className={inputCls} />
      </Field>

      <Field label="Email" hint="Optional.">
        <input name="email" type="email" defaultValue={customer.email} className={inputCls} />
      </Field>

      <Field label="Mobile number"
        hint="Your number is how we find your orders, so it cannot be changed here. Write to us and we will move the account over.">
        <input value={customer.phone} readOnly disabled
          className={`${inputCls} cursor-not-allowed bg-cream-2 text-muted`} />
      </Field>

      <Button as="button" type="submit" variant="outline" disabled={pending}>
        {pending ? 'Saving…' : 'Save'}
      </Button>
    </form>
  )
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, {})
  return (
    <form action={action} className="mt-5 space-y-4">
      <FormError>{state?.error}</FormError>
      {state?.ok && <FormOk>Changed. Anywhere else you were signed in has been signed out.</FormOk>}

      <Field label="Current password">
        <input name="current" type="password" required autoComplete="current-password" className={inputCls} />
      </Field>

      <Field label="New password" hint="At least 8 characters.">
        <input name="next" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
      </Field>

      <Button as="button" type="submit" variant="outline" disabled={pending}>
        {pending ? 'Changing…' : 'Change password'}
      </Button>
    </form>
  )
}
