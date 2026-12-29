import { useEffect, useRef, useState } from 'react'
import Icon from './icons/Icon.jsx'
import EditTransactionModal from './transactions/EditTransactionModal.jsx'
import TransactionRow from './transactions/TransactionRow.jsx'
import TransactionSearchBar from './transactions/TransactionSearchBar.jsx'
import { useTransactionFilter } from './transactions/useTransactionFilter.js'
import { dateInMonth } from '../utils/format.js'
import { Button } from './ui/Button.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { Empty, Panel, PanelHead, TableScroll, Title, TxTable } from './TransactionsTable.styles.js'

/** Transactions with search, type filter, sorting, edit, duplicate, delete. */
export default function TransactionsTable({ id, month, transactions, structure, onDelete, onUpdate, onDuplicate, onExport, notify, onError }) {
  const {
    query, setQuery, typeFilter, setTypeFilter, sort, setSort, visible, visibleTotal,
  } = useTransactionFilter(transactions)
  const [editing, setEditing] = useState(null)
  const { busy: exporting, run: runExport, isBusy: exportBusy } = useAsyncAction()

  const duplicate = async t => {
    try {
      await onDuplicate({
        type: t.type, category: t.category, subcategory: t.subcategory || '',
        amount: t.amount, note: t.note || '', date: dateInMonth(month),
      })
      notify('התנועה שוכפלה לחודש הנצפה')
    } catch (e) { onError(e.message) }
  }
  const searchRef = useRef(null)

  useEffect(() => {
    const onKey = e => {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
        e.preventDefault(); searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <Panel id={id}>
      <PanelHead>
        <Title><Icon name="receipt" size={20} /> תנועות החודש</Title>
        <Button disabled={exporting} onClick={async () => {
          if (exportBusy()) return
          try { await runExport(async () => { await onExport(); notify('הקובץ ירד למחשב') }) }
          catch (e) { onError(e.message) }
        }}>{exporting ? 'מייצא…' : <><Icon name="download" size={16} /> ייצוא CSV</>}</Button>
      </PanelHead>
      <TransactionSearchBar
        searchRef={searchRef}
        query={query} setQuery={setQuery}
        typeFilter={typeFilter} setTypeFilter={setTypeFilter}
        sort={sort} setSort={setSort}
        visibleCount={visible.length} totalCount={transactions.length}
        visibleTotal={visibleTotal}
      />
      <TableScroll>
        <TxTable>
          <thead><tr><th>תאריך</th><th>קטגוריה</th><th>הערה</th><th>סכום</th><th></th></tr></thead>
          <tbody>
            {visible.map(t => (
              <TransactionRow key={t.id} t={t} onEdit={setEditing} onDelete={onDelete} onError={onError}
                            onDuplicate={onDuplicate ? duplicate : undefined} />
            ))}
          </tbody>
        </TxTable>
      </TableScroll>
      {!transactions.length && (
        <Empty><Icon name="sprout" size={20} /> אין תנועות החודש עדיין.<br />לחץ על תת־קטגוריה למעלה כדי להוסיף, או העלה דף פירוט בנק והמערכת תקטלג לבד.</Empty>
      )}
      {transactions.length > 0 && !visible.length && (
        <Empty><Icon name="search" size={20} /> לא נמצאו תנועות שמתאימות לחיפוש. נסה מילה אחרת.</Empty>
      )}
      {editing && (
        <EditTransactionModal tx={editing} structure={structure} onClose={() => setEditing(null)}
                             onSave={onUpdate} notify={notify} onError={onError} />
      )}
    </Panel>
  )
}
