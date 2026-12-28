import { useState } from 'react'
import CategoryIcon from '../icons/CategoryIcon.jsx'
import Icon from '../icons/Icon.jsx'
import { fmt } from '../../utils/format.js'
import { ActionsCell, AmtCell, DeleteButton, DuplicateButton, EditButton, MutedCell } from './TransactionRow.styles.js'

export default function TransactionRow({ t, onEdit, onDelete, onDuplicate }) {
  const [duplicating, setDuplicating] = useState(false)
  const duplicate = async () => {
    setDuplicating(true)
    try { await onDuplicate(t) } finally { setDuplicating(false) }
  }
  return (
    <tr>
      <MutedCell>{t.date}</MutedCell>
      <td><CategoryIcon category={t.category} /> {t.category}{t.subcategory ? ' · ' + t.subcategory : ''}</td>
      <MutedCell>{t.note || ''}</MutedCell>
      <AmtCell $type={t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</AmtCell>
      <ActionsCell>
        {onDuplicate && (
          <DuplicateButton title="שכפל לתאריך היום" aria-label={'שכפול תנועה ' + t.category + ' לתאריך היום'}
            disabled={duplicating} onClick={duplicate}>
            <Icon name="copy" size={16} />
          </DuplicateButton>
        )}
        <EditButton title="עריכה" aria-label={'עריכת תנועה ' + t.category} onClick={() => onEdit(t)}><Icon name="edit" size={16} /></EditButton>
        <DeleteButton title="מחיקה לצמיתות"
          onClick={() => window.confirm(`למחוק לצמיתות את התנועה ${t.category} ${fmt(t.amount)}?`) && onDelete(t.id)}>
          <Icon name="trash" size={16} /> מחק</DeleteButton>
      </ActionsCell>
    </tr>
  )
}
