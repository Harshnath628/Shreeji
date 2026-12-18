'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { Button, Field, FormError, inputCls } from '@/components/ui'
import { registerAction, signInAction } from '@/app/(storefront)/account/actions'

export function SignInForm({ next }) {
  const [state, action, pending] = useActionState(signInAction, {})
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <FormError>{state?.error}</FormError>

      <Field label="Mobile number">
        <input name="phone" type="tel" inputMode="numeric" required autoComplete="username"
          placeholder="10-digit number" className={inputCls} />
      </Field>

      <Field label="Password">
        <input name="password" type="password" required autoComplete="current-password"
          className={inputCls} />
      </Field>

      <Button as="button" type="submit" disabled={pending} className="w-full">
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>

      <p className="text-center text-[0.88rem] text-muted">
        No account yet?{' '}
        <Link href={`/account/register?next=${encodeURIComponent(next)}`}
          className="text-plum-700 underline underline-offset-4">
          Make one
        </Link>
      </p>
    </form>
  )
}

export function RegisterForm({ next }) {
  const [state, action, pending] = useActionState(registerAction, {})
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <FormError>{state?.error}</FormError>

      <Field label="Your name">
        <input name="name" required autoComplete="name" className={inputCls} />
      </Field>

      <Field label="Mobile number"
        hint="The number the courier will call. Anything you have already ordered on it will appear in your orders.">
        <input name="phone" type="tel" inputMode="numeric" required autoComplete="tel"
          placeholder="10-digit number" className={inputCls} />
      </Field>

      <Field label="Email" hint="Optional. Only for order updates.">
        <input name="email" type="email" autoComplete="email" className={inputCls} />
      </Field>

      <Field label="Password" hint="At least 8 characters.">
        <input name="password" type="password" required minLength={8}
          autoComplete="new-password" className={inputCls} />
      </Field>

      <Button as="button" type="submit" disabled={pending} className="w-full">
        {pending ? 'Making your account…' : 'Create account'}
      </Button>

      <p className="text-center text-[0.88rem] text-muted">
        Already have one?{' '}
        <Link href={`/account/login?next=${encodeURIComponent(next)}`}
          className="text-plum-700 underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  )
}
