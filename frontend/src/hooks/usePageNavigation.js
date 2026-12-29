import { useCallback, useEffect, useRef, useState } from 'react'
import { LEGACY_PAGE_ALIASES, MONTH_PAGES, PAGE_KEYS } from '../domain/constants.js'
import { thisMonth } from '../utils/format.js'

const PAGE_KEY = 'page'
const MONTH_KEY = 'viewed-month'
const YEAR_KEY = 'viewed-year'
const MIN_YEAR = 2000
const MAX_YEAR = 2100

export const isValidYear = year =>
  Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR

export const isValidMonth = month => {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month || '')
  return Boolean(match) && isValidYear(Number(match[1]))
}

const resolvePage = raw =>
  PAGE_KEYS.includes(raw) ? raw : LEGACY_PAGE_ALIASES[raw] || null

/** Canonical hash: month pages carry the month, annual the year,
    period-less pages are bare. Old bare #page hashes still parse. */
const buildHash = ({ page, month, year }) =>
  page === 'annual' ? `#annual/${year}`
    : MONTH_PAGES.has(page) ? `#${page}/${month}`
      : `#${page}`

/** Parse a hash into { page, month|null, year|null }, or null when it
    is not an app route at all (e.g. an in-page anchor like
    #main-content — those must never hijack navigation). Invalid
    period segments fall back to null (= keep the current period). */
function parseHash(hash) {
  const [rawPage, segment] = hash.replace(/^#/, '').split('/')
  const page = resolvePage(rawPage)
  if (!page) return null
  return {
    page,
    month: MONTH_PAGES.has(page) && isValidMonth(segment) ? segment : null,
    year: page === 'annual' && /^\d{4}$/.test(segment || '') &&
      isValidYear(Number(segment)) ? Number(segment) : null,
  }
}

function initialState() {
  const fromHash = parseHash(window.location.hash)
  const storedMonth = localStorage.getItem(MONTH_KEY)
  const storedYear = Number(localStorage.getItem(YEAR_KEY))
  return {
    page: fromHash?.page || resolvePage(localStorage.getItem(PAGE_KEY)) || 'home',
    month: fromHash?.month || (isValidMonth(storedMonth) ? storedMonth : thisMonth()),
    year: fromHash?.year || (isValidYear(storedYear) ? storedYear : new Date().getFullYear()),
  }
}

/**
 * Page + period state with hash deep-links:
 *   #monthly/2026-12   #annual/2026   #balance
 * Backward compatible with bare #page and the old #planning (now
 * #recurring). Page navigation pushes a history entry; period
 * changes replace the current entry, so back/forward move between
 * pages with each page's period preserved, without flooding history
 * when stepping through months. Last page/period also persist in
 * localStorage. Monthly side-nav anchors use scrollIntoView and the
 * skip link preventDefaults, so neither touches this hash.
 */
export function usePageNavigation() {
  const [state, setState] = useState(initialState)
  const stateRef = useRef(state)
  stateRef.current = state
  const { page, month, year } = state

  useEffect(() => {
    localStorage.setItem(PAGE_KEY, page)
    localStorage.setItem(MONTH_KEY, month)
    localStorage.setItem(YEAR_KEY, String(year))
    // Canonicalize legacy/invalid/bare hashes in place (no new entry).
    const canonical = buildHash(state)
    if (window.location.hash !== canonical) {
      window.history.replaceState(null, '', canonical)
    }
  }, [state, page, month, year])

  useEffect(() => {
    const onHash = () => {
      const parsed = parseHash(window.location.hash)
      if (!parsed) return
      const current = stateRef.current
      const next = {
        page: parsed.page,
        month: parsed.month || current.month,
        year: parsed.year || current.year,
      }
      if (next.page === current.page && next.month === current.month &&
          next.year === current.year) return
      setState(next)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  /** navigate('monthly') or navigate('monthly', { month: '2026-12' }). */
  const navigate = useCallback((rawPage, period = {}) => {
    const nextPage = resolvePage(rawPage)
    if (!nextPage) return
    const next = {
      page: nextPage,
      month: isValidMonth(period.month) ? period.month : stateRef.current.month,
      year: isValidYear(period.year) ? period.year : stateRef.current.year,
    }
    setState(next)
    const canonical = buildHash(next)
    if (window.location.hash !== canonical) window.location.hash = canonical.slice(1)
    window.scrollTo({ top: 0 })
  }, [])

  const setMonth = useCallback(nextMonth => {
    if (!isValidMonth(nextMonth)) return
    setState(current => ({ ...current, month: nextMonth }))
  }, [])

  const setYear = useCallback(nextYear => {
    if (!isValidYear(nextYear)) return
    setState(current => ({ ...current, year: nextYear }))
  }, [])

  return { page, month, year, navigate, setMonth, setYear }
}
