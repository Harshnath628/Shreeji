'use client'

import { useActionState } from 'react'
import { signInAction } from '@/app/admin/actions'

export default function LoginForm() {
  const [state, action, pending] = useActionState(signInAction, {})

  return (
    <form action={action} className="mt-8 space-y-4 rounded-[1.4rem] border border-line bg-shell p-7">
      <label className="block">
        <span className="eyebrow text-gold-700">Email</span>
        <input
          name="email" type="email" required autoComplete="username" autoFocus
          className="mt-2 w-full rounded-full border border-line bg-cream px-5 py-3 text-[0.95rem] outline-none focus:border-gold-500"
        />
      </label>

      <label className="block">
        <span className="eyebrow text-gold-700">Password</span>
        <input
          name="password" type="password" required autoComplete="current-password"
          className="mt-2 w-full rounded-full border border-line bg-cream px-5 py-3 text-[0.95rem] outline-none focus:border-gold-500"
        />
      </label>

      {state?.error && (
        <p role="alert" className="rounded-2xl bg-plum-900/5 px-4 py-3 text-[0.85rem] text-plum-800">
          {state.error}
        </p>
      )}

      <button
        type="submit" disabled={pending}
        className="btn-gold w-full rounded-full px-8 py-3.5 text-[0.78rem] uppercase tracking-[0.18em] text-white disabled:opacity-60"
      >
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
