import BalanceView from '../components/BalanceView.jsx'
import { PageStack } from '../components/ui/layout.js'

export default function BalancePage(props) {
  return <PageStack><BalanceView {...props} /></PageStack>
}
