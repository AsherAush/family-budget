import { useRef, useState } from 'react'
import CategoryIcon from '../icons/CategoryIcon.jsx'
import Icon from '../icons/Icon.jsx'
import { fmt, formatDate } from '../../utils/format.js'
import { useConfirmDialog } from '../ui/useConfirmDialog.jsx'
import { ActionsCell, AmtCell, DeleteButton, DuplicateButton, EditButton, MutedCell } from './TransactionRow.styles.js'

export default function TransactionRow({ t, onEdit, onDelete, onDuplicate, onError }) {
  const [duplicating, setDuplicating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const inFlight = useRef(false)
  const [confirm, confirmDialog] = useConfirmDialog()
  const duplicate = async () => {
    if (inFlight.current) return
    inFlight.current = true
    setDuplicating(true)
    try { await onDuplicate(t) }
    finally { inFlight.current = false; setDuplicating(false) }
  }
  const remove = async () => {
    if (inFlight.current) return
    const ok = await confirm({
      title: 'מחיקת תנועה',
      message: `למחוק לצמיתות את התנועה ${t.category} ${fmt(t.amount)}? אי אפשר לשחזר.`,
      confirmLabel: 'מחק לצמיתות', danger: true,
    })
    if (!ok) return
    inFlight.current = true
    setDeleting(true)
    try { await onDelete(t.id) }
    catch (e) { onError?.(e.message) }
    finally { inFlight.current = false; setDeleting(false) }
  }
  return (
    <>
    <tr>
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
        <DeleteButton title="מחיקה לצמיתות" disabled={deleting || duplicating}
          aria-label={'מחיקת תנועה ' + t.category} onClick={remove}>
          <Icon name="trash" size={16} /> {deleting ? 'מוחק…' : 'מחק'}</DeleteButton>
      </ActionsCell>
    </tr>
    {confirmDialog}
    </>
  )
}
