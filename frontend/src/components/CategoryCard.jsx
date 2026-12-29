import { useId, useState } from 'react'
import { useTheme } from 'styled-components'
import { getCategoryColor } from '../theme/tokens.js'
import { fmt } from '../utils/format.js'
import BudgetBar from './BudgetBar.jsx'
import SubcategoryRow from './SubcategoryRow.jsx'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import {
  CatIcon, Footer, Header, NewSubInput, NewSubLabel, Root, Table, Title, Total,
} from './CategoryCard.styles.js'

/**
 * One category table (Excel-style): subcategory rows with monthly
 * totals, inline add, cell delete, and a custom-subcategory form with
 * a visible label and an explicit add button (Enter still works).
 * Interaction state is owned by CategoryGrid and passed in.
 */
export default function CategoryCard({
  id, month, type, category, subcategories, total, subTotals,
  openKey, busy, onToggleRow, onAdd, onAddCustomSubcategory,
  transactions, onDeleteTransaction, onRestoreTransaction,
  budget, onSetBudget, onDeleteBudget, onRestoreBudget, notify, onError,
}) {
  const [newSub, setNewSub] = useState('')
  const theme = useTheme()
  const color = getCategoryColor(theme, category)
  const inputId = useId()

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
                   onDeleteBudget={onDeleteBudget} onRestore={onRestoreBudget}
                   notify={notify} onError={onError} />
      )}
      <Table>
        <caption className="visually-hidden-caption">
          תת־קטגוריות של {category} החודש
        </caption>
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
                onRestore={onRestoreTransaction}
                notify={notify}
                onError={onError}
              />
            )
          })}
        </tbody>
      </Table>
      <Footer
        onSubmit={e => { e.preventDefault(); submitCustom() }}
      >
        <NewSubLabel htmlFor={inputId}>תת־קטגוריה חדשה ב{category}</NewSubLabel>
        <NewSubInput
          id={inputId}
          placeholder="שם התת־קטגוריה"
          value={newSub}
          onChange={e => setNewSub(e.target.value)}
        />
        <Button type="submit" $variant="soft" disabled={!newSub.trim()}>
          <Icon name="plus" size={16} /> הוסף
        </Button>
      </Footer>
    </Root>
  )
}
