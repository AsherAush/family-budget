import { useEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from 'styled-components'
import { getCategoryColor } from '../theme/tokens.js'
import { CAT_ICONS, TRANSACTION_TYPES, TYPE_META, categorySectionId } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import { REVEAL_CATEGORY_EVENT } from './CategoryGrid.jsx'
import { Group, Item, ItemIcon, ItemLabel, ItemTotal, Nav } from './MonthlySideNav.styles.js'

/**
 * Second-level navigation inside the monthly page content (the app
 * sidebar is the first level): summary, every category (icon + month
 * total, color matching its card), import, transactions. Jumping to a
 * zero category first asks the grid to expand its collapsed
 * "ללא תנועות החודש" section so the card exists before scrolling.
 * Clicking smooth-scrolls to the section; the section currently
 * in view is highlighted via IntersectionObserver. On narrow screens it
 * turns into a horizontal sticky chip bar (see MonthlySideNav.styles.js).
 */
export default function MonthlySideNav({ structure, catTotals, hideTotals = false }) {
  const theme = useTheme()
  const [active, setActive] = useState('sec-summary')
  const navRef = useRef(null)
  const itemRefs = useRef(new Map())
  const intersecting = useRef(new Set())
  const firstActive = useRef(true)

  const entries = useMemo(() => {
    const list = [{ id: 'sec-summary', icon: 'chart', label: 'סיכום' }]
    TRANSACTION_TYPES.forEach(type => {
      list.push({ group: TYPE_META[type].label, groupIcon: TYPE_META[type].icon })
      Object.keys(structure[type] || {}).forEach(category => {
        list.push({
          id: categorySectionId(type, category),
          icon: CAT_ICONS[category] || 'tag',
          label: category,
          total: catTotals[category] || 0,
          color: getCategoryColor(theme, category),
        })
      })
    })
    list.push(
      { id: 'sec-uploads', icon: 'upload', label: 'ייבוא' },
      { id: 'sec-transactions', icon: 'receipt', label: 'תנועות' },
    )
    return list
  }, [structure, catTotals, theme])

  const ids = useMemo(() => entries.filter(e => e.id).map(e => e.id), [entries])
  const idsKey = ids.join('|')

  // Publish the sticky header height as --header-h so the styled sidebar,
  // chip bar, and scroll-margin offset correctly at any screen size.
  useEffect(() => {
    const topbar = document.querySelector('header')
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
    const scroll = () => document.getElementById(id)?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    })
    if (document.getElementById(id)) { scroll(); return }
    // Collapsed zero category: expand its section, then scroll once
    // the card has rendered.
    window.dispatchEvent(new CustomEvent(REVEAL_CATEGORY_EVENT, { detail: id }))
    requestAnimationFrame(() => requestAnimationFrame(scroll))
  }

  return (
    <Nav ref={navRef} aria-label="ניווט בתוך עמוד חודשי" $padding="12px 10px">
      {entries.map((entry, i) =>
        entry.group ? (
          <Group key={'group-' + i}><Icon name={entry.groupIcon} size={16} /> {entry.group}</Group>
        ) : (
          <Item
            key={entry.id}
            ref={el => (el ? itemRefs.current.set(entry.id, el) : itemRefs.current.delete(entry.id))}
            $active={active === entry.id}
            aria-current={active === entry.id ? 'true' : undefined}
            onClick={() => jump(entry.id)}
            title={entry.label}
          >
            <ItemIcon $color={entry.color} $active={active === entry.id}>
              <Icon name={entry.icon} size={18} />
            </ItemIcon>
            <ItemLabel>{entry.label}</ItemLabel>
            {entry.total !== undefined && !hideTotals && (
              <ItemTotal $active={active === entry.id}>{fmt(entry.total)}</ItemTotal>
            )}
          </Item>
        ),
      )}
    </Nav>
  )
}
