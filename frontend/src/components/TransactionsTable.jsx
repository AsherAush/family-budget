import { useEffect, useRef, useState } from 'react'
import Icon from './icons/Icon.jsx'
import EditTransactionModal from './transactions/EditTransactionModal.jsx'
import TransactionRow from './transactions/TransactionRow.jsx'
import TransactionSearchBar from './transactions/TransactionSearchBar.jsx'
import { useTransactionFilter } from './transactions/useTransactionFilter.js'

/** Transactions with search, type filter, sorting, edit modal, delete. */
export default function TransactionsTable({ id, transactions, structure, onDelete, onUpdate, onExport, notify, onError }) {
  const {
    query, setQuery, typeFilter, setTypeFilter, sort, setSort, visible, visibleTotal,
  } = useTransactionFilter(transactions)
  const [editing, setEditing] = useState(null)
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
    <section id={id} className="panel reveal">
      <div className="panel-head">
        <h2><Icon name="receipt" size={20} /> תנועות החודש</h2>
        <button onClick={async () => {
          try { await onExport(); notify('הקובץ ירד למחשב') }
          catch (e) { onError(e.message) }
        }}><Icon name="download" size={16} /> ייצוא CSV</button>
      </div>
      <TransactionSearchBar
        searchRef={searchRef}
        query={query} setQuery={setQuery}
        typeFilter={typeFilter} setTypeFilter={setTypeFilter}
        sort={sort} setSort={setSort}
        visibleCount={visible.length} totalCount={transactions.length}
        visibleTotal={visibleTotal}
      />
      <div className="table-scroll">
        <table className="tx-table">
          <thead><tr><th>תאריך</th><th>קטגוריה</th><th>הערה</th><th>סכום</th><th></th></tr></thead>
          <tbody>
            {visible.map(t => (
              <TransactionRow key={t.id} t={t} onEdit={setEditing} onDelete={onDelete} />
            ))}
          </tbody>
        </table>
      </div>
      {!transactions.length && (
        <p className="empty-state"><Icon name="sprout" size={20} /> אין תנועות החודש עדיין.<br />לחץ על תת־קטגוריה למעלה כדי להוסיף, או העלה דף פירוט בנק והמערכת תקטלג לבד.</p>
      )}
      {transactions.length > 0 && !visible.length && (
        <p className="empty-state"><Icon name="search" size={20} /> לא נמצאו תנועות שמתאימות לחיפוש. נסה מילה אחרת.</p>
      )}
      {editing && (
        <EditTransactionModal tx={editing} structure={structure} onClose={() => setEditing(null)}
                             onSave={onUpdate} notify={notify} onError={onError} />
      )}
    </section>
  )
}
