import BalanceView from '../components/BalanceView.jsx'
import { PageContext, PageStack } from '../components/ui/layout.js'

export default function BalancePage(props) {
  return (
    <PageStack>
      <PageContext>
        תמונת מצב נוכחית של נכסים מול התחייבויות · לעדכון סכום של פריט מוחקים ומוסיפים מחדש
      </PageContext>
      <BalanceView {...props} />
    </PageStack>
  )
}
