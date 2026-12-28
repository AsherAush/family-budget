import AnnualView from '../components/AnnualView.jsx'
import { PageStack } from '../components/ui/layout.js'

export default function AnnualPage(props) {
  return <PageStack><AnnualView {...props} /></PageStack>
}
