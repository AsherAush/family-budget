import { useCallback, useEffect, useState } from 'react'
import { PAGE_KEYS } from '../domain/constants.js'

const PAGE_KEY = 'page'
const validPage = p => (PAGE_KEYS.includes(p) ? p : null)
const initialPage = () =>
  validPage(window.location.hash.replace('#', '')) ||
  validPage(localStorage.getItem(PAGE_KEY)) ||
  'home'

/** Page state with hash deep-link + last page remembered in localStorage. */
export function usePageNavigation() {
  const [page, setPage] = useState(initialPage)

  const navigate = useCallback(next => {
    if (!validPage(next)) return
    setPage(next)
    localStorage.setItem(PAGE_KEY, next)
    if (window.location.hash !== '#' + next) window.location.hash = next
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const onHash = () => {
      const next = validPage(window.location.hash.replace('#', ''))
      if (next) { setPage(next); localStorage.setItem(PAGE_KEY, next) }
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return { page, navigate }
}
