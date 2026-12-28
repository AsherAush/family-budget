import { Fragment } from 'react'
import { fmt } from '../utils/format.js'
import QuickAddForm from './QuickAddForm.jsx'
import Icon from './icons/Icon.jsx'

export default function SubcategoryRow({ name, amount, open, busy, onToggle, onAdd }) {
  return (
    <Fragment>
      <tr className={'sub-row' + (open ? ' open' : '')} onClick={onToggle} title="לחץ להוספת תנועה">
        <td>{name}</td>
        <td className={'amt' + (amount ? '' : ' zero')}>{amount ? fmt(amount) : '—'}</td>
        <td className="plus"><Icon name={open ? 'x' : 'plus'} size={16} /></td>
      </tr>
      {open && (
        <tr className="inline-row"><td colSpan="3">
          <QuickAddForm busy={busy} onSubmit={onAdd} />
        </td></tr>
      )}
    </Fragment>
  )
}
