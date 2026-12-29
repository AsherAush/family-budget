import { BALANCE_SECTIONS } from '../domain/constants.js'
import BalanceSection from './balance/BalanceSection.jsx'
import NetWorthHero from './balance/NetWorthHero.jsx'
import ErrorState from './ui/ErrorState.jsx'
import PageSkeleton from './ui/PageSkeleton.jsx'
import { BalanceGrid } from './BalanceView.styles.js'

/** Balance sheet: net-worth hero + assets / liabilities sections. */
export default function BalanceView({ balance, loading, error, onRetry, onAdd, onDelete, onRestore, notify, onError }) {
  if (error && !balance) {
    return <ErrorState title="לא הצלחנו לטעון את המאזן"
      message={error} onRetry={onRetry} />
  }
  if (!balance) return <PageSkeleton label="טוען את המאזן…" />
  const dataByKind = {
    asset: { items: balance.assets, total: balance.total_assets },
    liability: { items: balance.liabilities, total: balance.total_liabilities },
  }
  return (
    <>
      {error && (
        <ErrorState compact title="הרענון נכשל, מוצג המאזן האחרון"
          message={error} onRetry={onRetry} />
      )}
      <NetWorthHero balance={balance} />
      <BalanceGrid>
        {BALANCE_SECTIONS.map(section => (
          <BalanceSection
            key={section.kind}
            section={section}
            items={dataByKind[section.kind].items}
            total={dataByKind[section.kind].total}
            onAdd={onAdd}
            onDelete={onDelete}
            onRestore={onRestore}
            notify={notify}
            onError={onError}
          />
        ))}
      </BalanceGrid>
    </>
  )
}
