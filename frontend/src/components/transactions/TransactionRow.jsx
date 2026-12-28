import CategoryIcon from '../icons/CategoryIcon.jsx'
import Icon from '../icons/Icon.jsx'
import { fmt } from '../../utils/format.js'

export default function TransactionRow({ t, onEdit, onDelete }) {
  return (
    <tr>
      <td className="muted">{t.date}</td>
      <td><CategoryIcon category={t.category} /> {t.category}{t.subcategory ? ' · ' + t.subcategory : ''}</td>
      <td className="muted">{t.note || ''}</td>
      <td className={'amt ' + t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</td>
      <td className="tx-actions">
        <button className="del tx-edit" title="עריכה" onClick={() => onEdit(t)}><Icon name="edit" size={16} /></button>
        <button className="del tx-del" title="מחיקה לצמיתות"
          onClick={() => window.confirm(`למחוק לצמיתות את התנועה ${t.category} ${fmt(t.amount)}?`) && onDelete(t.id)}>
          <Icon name="trash" size={16} /> מחק</button>
      </td>
    </tr>
  )
}
