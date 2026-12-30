import { useRef, useState } from 'react'
import CategoryIcon from '../icons/CategoryIcon.jsx'
import Icon from '../icons/Icon.jsx'
import { fmt, formatDate } from '../../utils/format.js'
import { notifyUndo, transactionSnapshot } from '../../hooks/useUndoDelete.js'
import { ActionsCell, AmtCell, DeleteButton, DuplicateButton, EditButton, MutedCell } from './TransactionRow.styles.js'

export default function TransactionRow({ t, onEdit, onDelete, onRestore, onDuplicate, notify, onError, selected, onToggleSelect }) {
  const [duplicating, setDuplicating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const inFlight = useRef(false)
  const duplicate = async () => {
    if (inFlight.current) return
    inFlight.current = true
    setDuplicating(true)
    try { await onDuplicate(t) }
    finally { inFlight.current = false; setDuplicating(false) }
  }
  // Immediate delete + undo toast (snapshot recreates via create).
  const remove = async () => {
    if (inFlight.current) return
    inFlight.current = true
    setDeleting(true)
    const snapshot = transactionSnapshot(t)
    try {
      await onDelete(t.id)
      notifyUndo(notify, {
        text: 'התנועה נמחקה',
        restoredText: 'התנועה שוחזרה',
        restore: () => onRestore(snapshot),
      })
    } catch (e) { onError?.(e.message) }
    finally { inFlight.current = false; setDeleting(false) }
  }
  return (
    <tr>
      {onToggleSelect && (
        <td><input type="checkbox" checked={!!selected}
          aria-label={'בחירת תנועה ' + t.category}
          onChange={() => onToggleSelect(t.id)} /></td>
      )}
      <MutedCell><time dateTime={t.date}>{formatDate(t.date)}</time></MutedCell>
      <td><CategoryIcon category={t.category} /> {t.category}{t.subcategory ? ' · ' + t.subcategory : ''}</td>
      <MutedCell>{t.note || ''}</MutedCell>
      <AmtCell $type={t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</AmtCell>
      <ActionsCell>
        {onDuplicate && (
          <DuplicateButton title="שכפל לחודש הנצפה" aria-label={'שכפול תנועה ' + t.category + ' לחודש הנצפה'}
            disabled={duplicating || deleting} onClick={duplicate}>
            <Icon name="copy" size={16} />
          </DuplicateButton>
        )}
        <EditButton title="עריכה" disabled={duplicating || deleting} aria-label={'עריכת תנועה ' + t.category} onClick={() => onEdit(t)}><Icon name="edit" size={16} /></EditButton>
        <DeleteButton title="מחיקה" disabled={deleting || duplicating}
          aria-label={'מחיקת תנועה ' + t.category} onClick={remove}>
          <Icon name="trash" size={16} /> {deleting ? 'מוחק…' : 'מחק'}</DeleteButton>
      </ActionsCell>
    </tr>
  )
}
