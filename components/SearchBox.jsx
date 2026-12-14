'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SearchBox({ initial = '', autoFocus = false, onDone }) {
  const [q, setQ] = useState(initial)
  const router = useRouter()

  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        const term = q.trim()
        if (!term) return
        onDone?.()
        router.push(`/search?q=${encodeURIComponent(term)}`)
      }}
      className="flex overflow-hidden rounded-full border border-gold-500/40 bg-shell">
      <input
        value={q}
        onChange={e => setQ(e.target.value)}
        autoFocus={autoFocus}
        aria-label="Search the shop"
        placeholder="Poshak, mukut, rani pink…"
        className="w-full bg-transparent px-5 py-3 text-[0.95rem] outline-none placeholder:text-muted/70"
      />
      <button type="submit"
        className="btn-gold shrink-0 px-6 text-[0.72rem] uppercase tracking-[0.16em] text-white">
        Search
      </button>
    </form>
  )
}
