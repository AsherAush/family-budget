import { Fragment, useRef, useState } from 'react'
import { fmt, formatDate } from '../utils/format.js'
import QuickAddForm from './QuickAddForm.jsx'
import { notifyUndo, transactionSnapshot } from '../hooks/useUndoDelete.js'
import Icon from './icons/Icon.jsx'
import {
  AmtCell, DeleteButton, EmptyNote, InlineCell, NameCell, PlusCell, Row,
  ToggleButton, TxAmount, TxDate, TxItem, TxList, TxNote,
} from './SubcategoryRow.styles.js'

/**
 * One subcategory row: monthly sum, and when open — the month's
 * transactions in this cell (each deletable, with undo toast) plus
 * the inline quick-add form. Exactly the previous behavior, with
 * 40px touch targets and formatted Hebrew dates.
 */
export default function SubcategoryRow({
  name, month, amount, open, busy, onToggle, onAdd,
  transactions = [], onDelete, onRestore, notify, onError,
}) {
  const [deletingId, setDeletingId] = useState(null)
  const deleting = useRef(false)
  const rows = [...transactions].sort((a, b) => (b.date || '').localeCompare(a.date || ''))

  const remove = async t => {
    if (deleting.current) return
    deleting.current = true
    setDeletingId(t.id)
    const snapshot = transactionSnapshot(t)
    try {
      await onDelete(t.id)
      notifyUndo(notify, {
        text: 'התנועה נמחקה',
        restoredText: 'התנועה שוחזרה',
        restore: () => onRestore(snapshot),
      })
    } catch (e) {
      onError?.(e.message)
    } finally {
      deleting.current = false
      setDeletingId(null)
    }
  }

  return (
    <Fragment>
      <Row $open={open} onClick={onToggle} title="לחץ להוספה או מחיקה">
        <NameCell>{name}</NameCell>
        <AmtCell $zero={!amount}>{amount ? fmt(amount) : '—'}</AmtCell>
        <PlusCell>
          <ToggleButton type="button" aria-expanded={open}
            aria-label={(open ? 'סגירת ' : 'פתיחת ') + name + ' להוספה או מחיקה'}
            onClick={e => { e.stopPropagation(); onToggle() }}>
            <Icon name={open ? 'x' : 'plus'} size={16} />
          </ToggleButton>
        </PlusCell>
      </Row>
      {open && (
        <tr><InlineCell colSpan="3">
          {rows.length ? (
            <TxList>
              {rows.map(t => (
                <TxItem key={t.id}>
                  <TxDate>
                    <time dateTime={t.date}>{formatDate(t.date)}</time>
                  </TxDate>
                  <TxNote>{t.note || name}</TxNote>
                  <TxAmount>{fmt(t.amount)}</TxAmount>
                  <DeleteButton type="button" title="מחיקה"
                    aria-label={`מחיקת תנועה ${name} ${fmt(t.amount)}`}
                    disabled={deletingId !== null}
                    onClick={() => remove(t)}>
                    <Icon name="trash" size={15} />
                  </DeleteButton>
                </TxItem>
              ))}
            </TxList>
          ) : (
            <EmptyNote>אין תנועות החודש בתת־הקטגוריה הזו.</EmptyNote>
          )}
          <QuickAddForm busy={busy} month={month} onSubmit={onAdd} />
        </InlineCell></tr>
      )}
    </Fragment>
  )
}
