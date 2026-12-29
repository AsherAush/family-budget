import { useState } from 'react'
import CategoryIcon from '../../components/icons/CategoryIcon.jsx'
import Icon from '../../components/icons/Icon.jsx'
import EditTransactionModal from '../../components/transactions/EditTransactionModal.jsx'
import { Button } from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Panel from '../../components/ui/Panel.jsx'
import { CAT_ICONS, TYPE_META } from '../../domain/constants.js'
import { fmt, formatDate } from '../../utils/format.js'
import {
  Amount, Item, List, RecentIcon, RecentMeta, RecentName, RecentTitle,
} from './RecentTransactions.styles.js'

/**
 * Latest transactions of the viewed month. Tapping one opens it for
 * editing in place (the shared EditTransactionModal flow) instead of
 * navigating away; "לכולן" is the single door to the full table.
 * Dates are formatted Hebrew ("29 בדצמבר"), not raw ISO.
 */
export default function RecentTransactions({
  transactions, structure, onNavigate, onQuickAdd, onUpdate, notify, onError,
}) {
  const [editing, setEditing] = useState(null)
  const recent = [...(transactions || [])]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5)
  return (
    <Panel
      title="תנועות אחרונות"
      icon="receipt"
      actions={(
        <Button $variant="ghost" onClick={() => onNavigate('monthly')}>
          לכולן <Icon name="chevron-left" size={16} />
        </Button>
      )}
    >
      {recent.length ? (
        <List>
          {recent.map(t => {
            const name = t.note || t.subcategory || t.category
            return (
              <li key={t.id}>
                <Item
                  onClick={() => setEditing(t)}
                  aria-label={'עריכת תנועה ' + name + ', ' + fmt(t.amount) +
                    ', ' + formatDate(t.date, { year: true })}
                >
                  <RecentIcon>
                    {CAT_ICONS[t.category]
                      ? <CategoryIcon category={t.category} />
                      : <Icon name={TYPE_META[t.type]?.icon} size={20} />}
                  </RecentIcon>
                  <RecentName>
                    <RecentTitle>{name}</RecentTitle>
                    <RecentMeta>
                      {t.category}
                      {t.subcategory && t.note ? ' · ' + t.subcategory : ''}
                      {' · '}<time dateTime={t.date}>{formatDate(t.date)}</time>
                    </RecentMeta>
                  </RecentName>
                  <Amount $type={t.type}>
                    {t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}
                  </Amount>
                  <Icon name="edit" size={16} />
                </Item>
              </li>
            )
          })}
        </List>
      ) : (
        <EmptyState
          compact
          icon="sprout"
          title="אין עדיין תנועות החודש"
          description="הוסף תנועה בהוספה מהירה, או העלה דף בנק והמערכת תקטלג לבד."
          action={(
            <Button $variant="soft" onClick={onQuickAdd}>
              <Icon name="plus" size={16} /> הוספה מהירה
            </Button>
          )}
        />
      )}
      {editing && (
        <EditTransactionModal
          tx={editing}
          structure={structure}
          onClose={() => setEditing(null)}
          onSave={onUpdate}
          notify={notify}
          onError={onError}
        />
      )}
    </Panel>
  )
}
