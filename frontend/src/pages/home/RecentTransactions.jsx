import CategoryIcon from '../../components/icons/CategoryIcon.jsx'
import Icon from '../../components/icons/Icon.jsx'
import { CAT_ICONS, TYPE_META } from '../../domain/constants.js'
import { fmt } from '../../utils/format.js'
import { Button } from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/text.js'
import {
  Panel, PanelHead, PanelTitle, List, Item, RecentIcon, RecentName, RecentMeta, Amount,
} from './RecentTransactions.styles.js'

export default function RecentTransactions({ transactions, onNavigate }) {
  const recent = [...(transactions || [])]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5)
  return (
    <Panel>
      <PanelHead>
        <PanelTitle><Icon name="receipt" size={20} /> תנועות אחרונות</PanelTitle>
        <Button $variant="ghost" onClick={() => onNavigate('monthly')}>לכולן <Icon name="chevron-left" size={16} /></Button>
      </PanelHead>
      {recent.length ? (
        <List>
          {recent.map(t => (
            <li key={t.id}>
              <Item onClick={() => onNavigate('monthly')}>
                <RecentIcon>
                  {CAT_ICONS[t.category]
                    ? <CategoryIcon category={t.category} />
                    : <Icon name={TYPE_META[t.type]?.icon} size={20} />}
                </RecentIcon>
                <RecentName>
                  {t.note || t.subcategory || t.category}
                  <RecentMeta>{t.category} · {t.date}</RecentMeta>
                </RecentName>
                <Amount $type={t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</Amount>
              </Item>
            </li>
          ))}
        </List>
      ) : (
        <EmptyState as="p"><Icon name="sprout" size={20} /> אין עדיין תנועות החודש.<br />העלה דף בנק או הוסף הוצאה מהירה.</EmptyState>
      )}
    </Panel>
  )
}
