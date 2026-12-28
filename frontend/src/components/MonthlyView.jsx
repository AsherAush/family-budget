import CategoryGrid from './CategoryGrid.jsx'
import DangerZone from './DangerZone.jsx'
import DonutChart from './DonutChart.jsx'
import KpiRow from './KpiRow.jsx'
import MonthlySideNav from './MonthlySideNav.jsx'
import MonthlySummaryTable from './MonthlySummaryTable.jsx'
import TransactionsTable from './TransactionsTable.jsx'
import UploadPanel from './UploadPanel.jsx'

/**
 * Composition of the monthly tab; all data arrives via props.
 * A sticky side nav (chip bar on mobile) jumps to each section/category,
 * in the same order the sections appear on the page.
 */
export default function MonthlyView({
  summary, structure, subTotals, catTotals, transactions,
  onAddTransaction, onDeleteTransaction, onUpload, onError, onDeleteImported, onDeleteAll,
}) {
  return (
    <div className="monthly-layout">
      <MonthlySideNav structure={structure} catTotals={catTotals} />
      <div className="monthly-content">
        <div id="sec-summary" className="summary-block">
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
        </div>
        <CategoryGrid
          structure={structure}
          summary={summary}
          subTotals={subTotals}
          catTotals={catTotals}
          onAddTransaction={onAddTransaction}
          onError={onError}
        />
        <UploadPanel id="sec-uploads" onUpload={onUpload} />
        <TransactionsTable id="sec-transactions" transactions={transactions} onDelete={onDeleteTransaction} />
        <DangerZone id="sec-settings" onDeleteImported={onDeleteImported} onDeleteAll={onDeleteAll} onError={onError} />
      </div>
    </div>
  )
}
