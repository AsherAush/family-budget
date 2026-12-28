import { useState } from 'react'
import { PALETTE } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import BudgetBar from './BudgetBar.jsx'
import SubcategoryRow from './SubcategoryRow.jsx'
import CategoryIcon from './icons/CategoryIcon.jsx'

/**
 * One category table (Excel-style): subcategory rows with monthly
 * totals, inline add, and a custom-subcategory input.
 * Interaction state is owned by CategoryGrid and passed in.
 */
export default function CategoryCard({
  id, type, category, subcategories, colorIndex, total, subTotals,
  openKey, busy, onToggleRow, onAdd, onAddCustomSubcategory,
  budget, onSetBudget, onDeleteBudget, notify, onError,
}) {
  const [newSub, setNewSub] = useState('')
  const color = PALETTE[colorIndex % PALETTE.length]

  const submitCustom = () => {
    const value = newSub.trim()
    if (!value) return
    onAddCustomSubcategory(type, category, value)
    setNewSub('')
  }

  return (
    <section id={id} className="cat-card reveal" style={{ '--cat': color }}>
      <header>
        <span className="cat-icon"><CategoryIcon category={category} /></span>
        <h3>{category}</h3>
        <strong className={total ? '' : 'muted'}>{fmt(total)}</strong>
      </header>
      {type === 'expense' && (
        <BudgetBar budget={budget} category={category} onSetBudget={onSetBudget}
                   onDeleteBudget={onDeleteBudget} notify={notify} onError={onError} />
      )}
      <table>
        <tbody>
          {subcategories.map(sub => {
            const key = type + '|' + category + '|' + sub
            return (
              <SubcategoryRow
                key={sub}
                name={sub}
                amount={subTotals[category + '|' + sub] || 0}
                open={openKey === key}
                busy={busy}
                onToggle={() => onToggleRow(key)}
                onAdd={form => onAdd(type, category, sub, form)}
              />
            )
          })}
        </tbody>
      </table>
      <footer>
        <input placeholder="+ תת־קטגוריה חדשה" value={newSub}
               onChange={e => setNewSub(e.target.value)}
               onKeyDown={e => { if (e.key === 'Enter') submitCustom() }} />
      </footer>
    </section>
  )
}
