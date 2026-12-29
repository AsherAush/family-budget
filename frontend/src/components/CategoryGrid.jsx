import { useRef, useState } from 'react'
import { useTheme } from 'styled-components'
import { getTypeColor } from '../theme/tokens.js'
import { TRANSACTION_TYPES, TYPE_META, categorySectionId } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import CategoryCard from './CategoryCard.jsx'
import Icon from './icons/Icon.jsx'
import { CatGrid, TypeSection, TypeTitle, TypeTotal } from './CategoryGrid.styles.js'

/**
 * The Excel-style grid: a section per transaction type, a card per
 * category. Owns only grid interaction state (open row, custom
 * subcategories); data and persistence come in via props.
 */
export default function CategoryGrid({ month, structure, summary, subTotals, catTotals, budgets, transactions, onAddTransaction, onDeleteTransaction, onSetBudget, onDeleteBudget, notify, onError }) {
  const theme = useTheme()
  const [openKey, setOpenKey] = useState('')
  const [customSubs, setCustomSubs] = useState({})
  const [busy, setBusy] = useState(false)

  const toggleRow = key => setOpenKey(openKey === key ? '' : key)

  const adding = useRef(false)
  const addInline = async (type, category, subcategory, form) => {
    if (!form.amount || adding.current) return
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

  return TRANSACTION_TYPES.map(type => (
    <TypeSection key={type}>
      <TypeTitle>
        <Icon name={TYPE_META[type].icon} /> {TYPE_META[type].label}
        {summary && <TypeTotal $color={getTypeColor(theme, type)}>{fmt(summary[type])}</TypeTotal>}
      </TypeTitle>
      <CatGrid>
        {Object.entries(structure[type] || {}).map(([category, subs]) => (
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
            onAddCustomSubcategory={addCustomSubcategory}
            budget={(budgets || []).find(b => b.category === category && !b.subcategory)}
            onSetBudget={onSetBudget}
            onDeleteBudget={onDeleteBudget}
            notify={notify}
            onError={onError}
          />
        ))}
      </CatGrid>
    </TypeSection>
  ))
}
