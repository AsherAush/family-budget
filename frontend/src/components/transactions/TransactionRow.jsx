import CategoryIcon from '../icons/CategoryIcon.jsx'
import Icon from '../icons/Icon.jsx'
import { fmt } from '../../utils/format.js'
import { ActionsCell, AmtCell, DeleteButton, EditButton, MutedCell } from './TransactionRow.styles.js'

export default function TransactionRow({ t, onEdit, onDelete }) {
  return (
    <tr>
      <MutedCell>{t.date}</MutedCell>
      <td><CategoryIcon category={t.category} /> {t.category}{t.subcategory ? ' · ' + t.subcategory : ''}</td>
      <MutedCell>{t.note || ''}</MutedCell>
      <AmtCell $type={t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</AmtCell>
      <ActionsCell>
        <EditButton title="עריכה" onClick={() => onEdit(t)}><Icon name="edit" size={16} /></EditButton>
        <DeleteButton title="מחיקה לצמיתות"
          onClick={() => window.confirm(`למחוק לצמיתות את התנועה ${t.category} ${fmt(t.amount)}?`) && onDelete(t.id)}>
          <Icon name="trash" size={16} /> מחק</DeleteButton>
      </ActionsCell>
    </tr>
  )
}
