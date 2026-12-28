import { Fragment } from 'react'
import { fmt } from '../utils/format.js'
import QuickAddForm from './QuickAddForm.jsx'
import Icon from './icons/Icon.jsx'
import { AmtCell, InlineCell, PlusCell, Row, ToggleButton } from './SubcategoryRow.styles.js'

export default function SubcategoryRow({ name, amount, open, busy, onToggle, onAdd }) {
  return (
    <Fragment>
      <Row $open={open} onClick={onToggle} title="לחץ להוספת תנועה">
        <td>{name}</td>
        <AmtCell $zero={!amount}>{amount ? fmt(amount) : '—'}</AmtCell>
        <PlusCell>
          <ToggleButton type="button" aria-expanded={open}
            aria-label={(open ? 'סגירת הוספת תנועה ל' : 'הוספת תנועה ל') + name}
            onClick={e => { e.stopPropagation(); onToggle() }}>
            <Icon name={open ? 'x' : 'plus'} size={16} />
          </ToggleButton>
        </PlusCell>
      </Row>
      {open && (
        <tr><InlineCell colSpan="3">
          <QuickAddForm busy={busy} onSubmit={onAdd} />
        </InlineCell></tr>
      )}
    </Fragment>
  )
}
