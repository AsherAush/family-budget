import { useEffect, useRef, useState } from 'react'
import { useTheme } from 'styled-components'
import { getTypeColor } from '../theme/tokens.js'
import { TRANSACTION_TYPES, TYPE_META, categorySectionId } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import CategoryCard from './CategoryCard.jsx'
import Icon from './icons/Icon.jsx'
import {
  CatGrid, TypeSection, TypeTitle, TypeTotal, ZeroSection, ZeroToggle,
} from './CategoryGrid.styles.js'

/** Side-nav asks the grid to reveal a (possibly collapsed) category. */
export const REVEAL_CATEGORY_EVENT = 'monthly:reveal-category'

/**
 * The Excel-style grid: a section per transaction type, a card per
 * category. Categories with activity (or a budget to watch) show
 * first; zero categories collapse into a "ללא תנועות החודש" section
 * that expands on demand — still fully addable once open, and the
 * side nav reveals it before scrolling (REVEAL_CATEGORY_EVENT).
 * Owns only grid interaction state (open row, custom subcategories,
 * expanded zero sections); data and persistence come in via props.
 */
export default function CategoryGrid({ month, structure, summary, subTotals, catTotals, budgets, transactions, onAddTransaction, onDeleteTransaction, onRestoreTransaction, onSetBudget, onDeleteBudget, onRestoreBudget, notify, onError }) {
  const theme = useTheme()
  const [openKey, setOpenKey] = useState('')
  const [customSubs, setCustomSubs] = useState({})
  const [expandedZero, setExpandedZero] = useState({})
  const [busy, setBusy] = useState(false)

  const toggleRow = key => setOpenKey(openKey === key ? '' : key)

  // Reveal the zero section containing a category the side nav jumps
  // to, so its card exists in the DOM before the scroll happens.
  useEffect(() => {
    const reveal = e => {
      const id = e.detail
      for (const type of TRANSACTION_TYPES) {
        const hit = Object.keys(structure[type] || {})
          .some(category => categorySectionId(type, category) === id)
        if (hit) {
          setExpandedZero(prev => (prev[type] ? prev : { ...prev, [type]: true }))
          return
        }
      }
    }
    window.addEventListener(REVEAL_CATEGORY_EVENT, reveal)
    return () => window.removeEventListener(REVEAL_CATEGORY_EVENT, reveal)
  }, [structure])

  const adding = useRef(false)
  const addInline = async (type, category, subcategory, form) => {
    if (!(Number(form.amount) > 0) || adding.current) return
    adding.current = true
    setBusy(true)
    try {
      await onAddTransaction({
        type, category, subcategory,
        amount: Number(form.amount), note: form.note, date: form.date,
      })
      setOpenKey('')
    } catch (e) {
      onError(e.message)
      throw e
    } finally {
      adding.current = false
      setBusy(false)
    }
  }

  const addCustomSubcategory = (type, category, name) => {
    const key = type + '|' + category
    setCustomSubs({ ...customSubs, [key]: [...(customSubs[key] || []), name] })
    setOpenKey(key + '|' + name)
  }

  const subcategoriesFor = (type, category, subs) => {
    const extra = customSubs[type + '|' + category] || []
    const all = [...subs, ...extra.filter(s => !subs.includes(s))]
    // subcategories that appear in data but not in structure
    Object.keys(subTotals).forEach(k => {
      const [c, s] = k.split('|')
      if (c === category && s && !all.includes(s)) all.push(s)
    })
    return all
  }

  const budgetFor = category =>
    (budgets || []).find(b => b.category === category && !b.subcategory)

  const renderCard = (type, category, subs) => (
    <CategoryCard
      key={type + category}
      month={month}
      id={categorySectionId(type, category)}
      type={type}
      category={category}
      subcategories={subcategoriesFor(type, category, subs)}
      total={catTotals[category] || 0}
      subTotals={subTotals}
      openKey={openKey}
      busy={busy}
      onToggleRow={toggleRow}
      onAdd={addInline}
      transactions={transactions}
      onDeleteTransaction={onDeleteTransaction}
      onRestoreTransaction={onRestoreTransaction}
      onRestoreBudget={onRestoreBudget}
      onAddCustomSubcategory={addCustomSubcategory}
      budget={budgetFor(category)}
      onSetBudget={onSetBudget}
      onDeleteBudget={onDeleteBudget}
      notify={notify}
      onError={onError}
    />
  )

  return TRANSACTION_TYPES.map(type => {
    const entries = Object.entries(structure[type] || {})
    // A category stays visible when it has money this month, a budget
    // to watch, a custom subcategory in progress, or the open row.
    const isActive = ([category]) =>
      (catTotals[category] || 0) > 0 ||
      Boolean(budgetFor(category)) ||
      Boolean(customSubs[type + '|' + category]?.length) ||
      openKey.startsWith(type + '|' + category + '|')
    const active = entries.filter(isActive)
    const zero = entries.filter(entry => !isActive(entry))
    const zeroOpen = Boolean(expandedZero[type])
    return (
      <TypeSection key={type}>
        <TypeTitle>
          <Icon name={TYPE_META[type].icon} /> {TYPE_META[type].label}
          {summary && <TypeTotal $color={getTypeColor(theme, type)}>{fmt(summary[type])}</TypeTotal>}
        </TypeTitle>
        {active.length > 0 && (
          <CatGrid>
            {active.map(([category, subs]) => renderCard(type, category, subs))}
          </CatGrid>
        )}
        {zero.length > 0 && (
          <ZeroSection>
            <ZeroToggle
              type="button"
              aria-expanded={zeroOpen}
              onClick={() => setExpandedZero({ ...expandedZero, [type]: !zeroOpen })}
            >
              <Icon name={zeroOpen ? 'chevron-down' : 'chevron-left'} size={18} />
              ללא תנועות החודש ({zero.length})
              <span>{zeroOpen ? 'הסתר' : 'הצג כדי להוסיף'}</span>
            </ZeroToggle>
            {zeroOpen && (
              <CatGrid>
                {zero.map(([category, subs]) => renderCard(type, category, subs))}
              </CatGrid>
            )}
          </ZeroSection>
        )}
      </TypeSection>
    )
  })
}
