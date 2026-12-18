'use client'

import { useActionState, useState } from 'react'
import { replyToReviewAction } from '@/app/admin/actions'

/**
 * Your answer, shown under the review on the shop. Collapsed until it is
 * wanted, so a list of forty reviews is still a list rather than a wall of
 * open text boxes.
 */
export default function ReplyBox({ id, reply }) {
  const [open, setOpen] = useState(Boolean(reply))
  const [state, action, pending] = useActionState(replyToReviewAction, {})

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)}
        className="mt-4 text-[0.82rem] text-plum-700 underline-offset-4 hover:underline">
        Write a reply
      </button>
    )
  }

  return (
    <form action={action} className="mt-4 rounded-xl border border-line bg-cream p-4">
      <input type="hidden" name="id" value={id} />
      <label className="block text-[0.78rem] uppercase tracking-[0.14em] text-plum-700">
        Your reply
        <textarea name="reply" defaultValue={reply} rows={3}
          placeholder="Shown under the review on the shop. Leave it empty to remove a reply."
          className="mt-2 w-full rounded-lg border border-line bg-shell px-3 py-2 text-[0.92rem] text-ink outline-none focus:border-gold-500" />
      </label>
      <div className="mt-3 flex items-center gap-3">
        <button type="submit" disabled={pending}
          className="rounded-full border border-gold-500 bg-shell px-4 py-1.5 text-[0.8rem] text-plum-800 transition hover:bg-gold-100 disabled:opacity-60">
          {pending ? 'Saving…' : 'Save reply'}
        </button>
        {state?.ok && <span className="text-[0.8rem] text-gold-700">Saved.</span>}
        {state?.error && <span className="text-[0.8rem] text-plum-800">{state.error}</span>}
      </div>
    </form>
  )
}
