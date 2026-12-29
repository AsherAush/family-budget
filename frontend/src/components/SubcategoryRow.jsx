import { Fragment, useRef, useState } from 'react'
import { fmt } from '../utils/format.js'
import QuickAddForm from './QuickAddForm.jsx'
import { useConfirmDialog } from './ui/useConfirmDialog.jsx'
import Icon from './icons/Icon.jsx'
import {
  AmtCell, DeleteButton, EmptyNote, InlineCell, PlusCell, Row, ToggleButton,
  TxAmount, TxDate, TxItem, TxList, TxNote,
} from './SubcategoryRow.styles.js'

const shortDate = iso => (iso && iso.length >= 10 ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : iso || '')

/**
 * One subcategory row: monthly sum, and when open — the month's
 * transactions in this cell (each deletable) plus the quick-add form.
 */
export default function SubcategoryRow({
  name, month, amount, open, busy, onToggle, onAdd,
  transactions = [], onDelete, notify, onError,
}) {
  const [deletingId, setDeletingId] = useState(null)
  const deleting = useRef(false)
  const [confirm, confirmDialog] = useConfirmDialog()
  const rows = [...transactions].sort((a, b) => (b.date || '').localeCompare(a.date || ''))

  const remove = async t => {
    if (deleting.current) return
    const ok = await confirm({
      title: 'מחיקת תנועה',
      message: `למחוק לצמיתות את התנועה ${name} ${fmt(t.amount)}? אי אפשר לשחזר.`,
      confirmLabel: 'מחק לצמיתות', danger: true,
    })
    if (!ok) return
    deleting.current = true
    setDeletingId(t.id)
    try {
      await onDelete(t.id)
      notify?.('התנועה נמחקה')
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
        <td>{name}</td>
        <AmtCell $zero={!amount}>{amount ? fmt(amount) : '—'}</AmtCell>
        <PlusCell>
          <ToggleButton type="button" aria-expanded={open}
            aria-label={(open ? 'סגירת ' : 'פתיחת ') + name}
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
                  <TxDate>{shortDate(t.date)}</TxDate>
                  <TxNote>{t.note || name}</TxNote>
                  <TxAmount>{fmt(t.amount)}</TxAmount>
                  <DeleteButton type="button" title="מחיקה לצמיתות"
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
      {confirmDialog}
    </Fragment>
  )
}
