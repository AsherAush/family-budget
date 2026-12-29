import { useCallback, useEffect, useRef, useState } from 'react'

const seenKey = email => `guided-tour-seen:v1:${(email || '').trim().toLowerCase()}`

/**
 * Guided-tour visibility. Auto-opens once per user on a fresh login
 * (token appearing during this session — a returning user with a
 * stored session is never interrupted), remembered in localStorage
 * per account email. Manual launches via startTour() ignore the flag.
 * Closing (finish or skip) marks it seen for that user.
 */
export function useGuidedTour({ token, email }) {
  const [open, setOpen] = useState(false)
  const prevTokenRef = useRef(token)

  useEffect(() => {
    const freshLogin = !prevTokenRef.current && Boolean(token)
    prevTokenRef.current = token
    if (!freshLogin || !email) return undefined
    if (localStorage.getItem(seenKey(email))) return undefined
    const timer = setTimeout(() => setOpen(true), 900)
    return () => clearTimeout(timer)
  }, [token, email])

  const startTour = useCallback(() => setOpen(true), [])
  const closeTour = useCallback(() => {
    setOpen(false)
    if (email) localStorage.setItem(seenKey(email), '1')
  }, [email])

  return { tourOpen: open, startTour, closeTour }
}
