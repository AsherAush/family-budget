import { CAT_ICONS } from '../domain/constants.js'
import { fmt } from '../utils/format.js'

export default function TransactionsTable({ id, transactions, onDelete }) {
  return (
    <section id={id} className="panel">
      <h2>תנועות החודש</h2>
      <table className="tx-table">
        <thead><tr><th>תאריך</th><th>קטגוריה</th><th>הערה</th><th>סכום</th><th></th></tr></thead>
        <tbody>
          {transactions.map(t => (
            <tr key={t.id}>
              <td className="muted">{t.date}</td>
              <td>{CAT_ICONS[t.category] || ''} {t.category}{t.subcategory ? ' · ' + t.subcategory : ''}</td>
              <td className="muted">{t.note || ''}</td>
              <td className={'amt ' + t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</td>
              <td><button className="del tx-del" title="מחיקה לצמיתות"
              onClick={() => window.confirm(`למחוק לצמיתות את התנועה ${t.category} ${fmt(t.amount)}?`) && onDelete(t.id)}>
              🗑️ מחק</button></td>
            </tr>
          ))}
          {!transactions.length && <tr><td colSpan="5" className="muted center">אין תנועות החודש. לחץ על תת־קטגוריה למעלה כדי להוסיף, או העלה דף פירוט בנק.</td></tr>}
        </tbody>
      </table>
    </section>
  )
}
