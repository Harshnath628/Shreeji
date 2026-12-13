'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

/**
 * react-router's useSearchParams API, on top of the Next.js router, so the
 * filter code in the shop reads the same as it did before the migration.
 *
 * Returns [params, setParams] where setParams takes a plain object or a
 * URLSearchParams, and an options object with { replace }.
 */
export function useQueryParams() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const setParams = useCallback((next, opts = {}) => {
    const sp = next instanceof URLSearchParams
      ? next
      : new URLSearchParams(Object.entries(next || {}).filter(([, v]) => v !== '' && v != null))
    const qs = sp.toString()
    const url = qs ? `${pathname}?${qs}` : pathname
    const go = opts.replace ? router.replace : router.push
    go.call(router, url, { scroll: false })
  }, [router, pathname])

  return [params, setParams]
}
