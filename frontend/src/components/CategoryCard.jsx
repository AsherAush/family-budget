import { useState } from 'react'
import { useTheme } from 'styled-components'
import { getCategoryColor } from '../theme/tokens.js'
import { fmt } from '../utils/format.js'
import BudgetBar from './BudgetBar.jsx'
import SubcategoryRow from './SubcategoryRow.jsx'
import CategoryIcon from './icons/CategoryIcon.jsx'
import {
  CatIcon, Footer, Header, NewSubInput, Root, Table, Title, Total,
} from './CategoryCard.styles.js'

/**
 * One category table (Excel-style): subcategory rows with monthly
 * totals, inline add, and a custom-subcategory input.
 * Interaction state is owned by CategoryGrid and passed in.
 */
export default function CategoryCard({
  id, month, type, category, subcategories, total, subTotals,
  openKey, busy, onToggleRow, onAdd, onAddCustomSubcategory,
  transactions, onDeleteTransaction,
  budget, onSetBudget, onDeleteBudget, notify, onError,
}) {
  const [newSub, setNewSub] = useState('')
  const theme = useTheme()
  const color = getCategoryColor(theme, category)

  const submitCustom = () => {
    const value = newSub.trim()
    if (!value) return
    onAddCustomSubcategory(type, category, value)
    setNewSub('')
  }

  return (
    <Root id={id} $padding="0">
      <Header>
        <CatIcon $color={color}><CategoryIcon category={category} /></CatIcon>
        <Title>{category}</Title>
        <Total $muted={!total}>{fmt(total)}</Total>
      </Header>
      {type === 'expense' && (
        <BudgetBar budget={budget} category={category} onSetBudget={onSetBudget}
                   onDeleteBudget={onDeleteBudget} notify={notify} onError={onError} />
      )}
      <Table>
        <tbody>
          {subcategories.map(sub => {
            const key = type + '|' + category + '|' + sub
            return (
              <SubcategoryRow
                key={sub}
                month={month}
                name={sub}
                amount={subTotals[category + '|' + sub] || 0}
                open={openKey === key}
                busy={busy}
                onToggle={() => onToggleRow(key)}
                onAdd={form => onAdd(type, category, sub, form)}
                transactions={(transactions || []).filter(t =>
                  t.type === type && t.category === category && (t.subcategory || '') === sub)}
                onDelete={onDeleteTransaction}
                notify={notify}
                onError={onError}
              />
            )
          })}
        </tbody>
      </Table>
      <Footer>
        <NewSubInput placeholder="+ תת־קטגוריה חדשה" value={newSub}
               onChange={e => setNewSub(e.target.value)}
               onKeyDown={e => { if (e.key === 'Enter') submitCustom() }} />
      </Footer>
    </Root>
  )
}
