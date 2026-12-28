import CategoryGrid from './CategoryGrid.jsx'
import DangerZone from './DangerZone.jsx'
import DonutChart from './DonutChart.jsx'
import KpiRow from './KpiRow.jsx'
import MonthlySummaryTable from './MonthlySummaryTable.jsx'
import TransactionsTable from './TransactionsTable.jsx'
import UploadPanel from './UploadPanel.jsx'

/** Composition of the monthly tab; all data arrives via props. */
export default function MonthlyView({
  summary, structure, subTotals, catTotals, transactions,
  onAddTransaction, onDeleteTransaction, onUpload, onError, onDeleteImported, onDeleteAll,
}) {
  return (
    <>
      <KpiRow summary={summary} />
      {summary && (
        <section className="overview">
          <div className="panel">
            <h2>התפלגות הוצאות</h2>
            <DonutChart data={summary.by_category || []} total={summary.expense} />
          </div>
          <div className="panel">
            <h2>סיכום הוצאות חודשי</h2>
            <MonthlySummaryTable summary={summary} />
          </div>
        </section>
      )}
      <UploadPanel onUpload={onUpload} />
      <CategoryGrid
        structure={structure}
        summary={summary}
        subTotals={subTotals}
        catTotals={catTotals}
        onAddTransaction={onAddTransaction}
        onError={onError}
      />
      <TransactionsTable transactions={transactions} onDelete={onDeleteTransaction} />
      <DangerZone onDeleteImported={onDeleteImported} onDeleteAll={onDeleteAll} onError={onError} />
    </>
  )
}
