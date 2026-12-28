import { useEffect, useMemo, useRef, useState } from 'react'
import { CAT_ICONS, PALETTE, TRANSACTION_TYPES, TYPE_META, categorySectionId } from '../domain/constants.js'
import { fmt } from '../utils/format.js'

/**
 * Sticky side navigation for the monthly view: summary, every category
 * (icon + month total, color matching its card), uploads, transactions,
 * settings. Clicking smooth-scrolls to the section; the section currently
 * in view is highlighted via IntersectionObserver. On narrow screens CSS
 * turns it into a horizontal sticky chip bar.
 */
export default function MonthlySideNav({ structure, catTotals }) {
  const [active, setActive] = useState('sec-summary')
  const navRef = useRef(null)
  const itemRefs = useRef(new Map())
  const intersecting = useRef(new Set())
  const firstActive = useRef(true)

  const entries = useMemo(() => {
    const list = [{ id: 'sec-summary', icon: '📊', label: 'סיכום' }, { id: 'sec-insights', icon: '✨', label: 'תובנות' }]
    let colorIdx = 0
    TRANSACTION_TYPES.forEach(type => {
      list.push({ group: TYPE_META[type].icon + ' ' + TYPE_META[type].label })
      Object.keys(structure[type] || {}).forEach(category => {
        list.push({
          id: categorySectionId(type, category),
          icon: CAT_ICONS[category] || '📌',
          label: category,
          total: catTotals[category] || 0,
          color: PALETTE[colorIdx++ % PALETTE.length],
        })
      })
    })
    list.push(
      { id: 'sec-recurring', icon: '🔁', label: 'קבועות ותקציבים' },
      { id: 'sec-uploads', icon: '📤', label: 'העלאות' },
      { id: 'sec-transactions', icon: '🧾', label: 'תנועות' },
      { id: 'sec-settings', icon: '⚙️', label: 'הגדרות' },
    )
    return list
  }, [structure, catTotals])

  const ids = useMemo(() => entries.filter(e => e.id).map(e => e.id), [entries])
  const idsKey = ids.join('|')

  // Publish the sticky header height so CSS can offset the sidebar,
  // chip bar, and scroll-margin correctly at any screen size.
  useEffect(() => {
    const topbar = document.querySelector('.topbar')
    if (!topbar) return
    const publish = () =>
      document.documentElement.style.setProperty('--header-h', topbar.offsetHeight + 'px')
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(topbar)
    return () => observer.disconnect()
  }, [])

  // Highlight the first (in page order) section crossing the upper band.
  useEffect(() => {
    intersecting.current = new Set()
    const observer = new IntersectionObserver(
      observed => {
        observed.forEach(entry => {
          if (entry.isIntersecting) intersecting.current.add(entry.target.id)
          else intersecting.current.delete(entry.target.id)
        })
        const current = ids.find(id => intersecting.current.has(id))
        if (current) setActive(current)
      },
      { rootMargin: '-25% 0px -65% 0px' },
    )
    ids.forEach(id => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey])

  // Keep the active item visible inside the sidebar / chip bar itself.
  useEffect(() => {
    if (firstActive.current) { firstActive.current = false; return }
    itemRefs.current.get(active)?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [active])

  const jump = id => {
    setActive(id)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <nav className="side-nav" ref={navRef} aria-label="ניווט מהיר לקטגוריות">
      {entries.map((entry, i) =>
        entry.group ? (
          <div key={'group-' + i} className="side-nav-group">{entry.group}</div>
        ) : (
          <button
            key={entry.id}
            ref={el => (el ? itemRefs.current.set(entry.id, el) : itemRefs.current.delete(entry.id))}
            className={'side-nav-item' + (active === entry.id ? ' active' : '') + (entry.total ? ' has-total' : '')}
            style={entry.color ? { '--cat': entry.color } : undefined}
            onClick={() => jump(entry.id)}
            title={entry.label}
          >
            <span className="side-nav-icon">{entry.icon}</span>
            <span className="side-nav-label">{entry.label}</span>
            {entry.total !== undefined && <span className="side-nav-total">{fmt(entry.total)}</span>}
          </button>
        ),
      )}
    </nav>
  )
}
