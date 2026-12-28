import CategoryGrid from '../components/CategoryGrid.jsx'
import DonutChart from '../components/DonutChart.jsx'
import KpiRow from '../components/KpiRow.jsx'
import MonthlySideNav from '../components/MonthlySideNav.jsx'
import MonthlySummaryTable from '../components/MonthlySummaryTable.jsx'
import TransactionsTable from '../components/TransactionsTable.jsx'
import UploadPanel from '../components/UploadPanel.jsx'
import Icon from '../components/icons/Icon.jsx'

export function PageSkeleton({ label = 'טוען…' }) {
  return (
    <div className="skeleton-wrap" aria-label="טוען">
      <div className="kpis">{[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton kpi-skel" />)}</div>
      <div className="skeleton panel-skel" />
      <div className="cat-grid">{[1, 2, 3].map(i => <div key={i} className="skeleton card-skel" />)}</div>
      <p className="muted center">{label} <Icon name="sparkles" size={16} /></p>
    </div>
  )
}

/** Monthly page: KPIs, donut + summary, category grid, uploads, transactions. */
export default function MonthlyPage({
  summary, structure, subTotals, catTotals, transactions, loading, budgets,
  onAddTransaction, onDeleteTransaction, onUpdateTransaction, onUpload, onError,
  onSetBudget, onDeleteBudget, onExport, notify,
}) {
  return (
    <div className="monthly-layout">
      <MonthlySideNav structure={structure} catTotals={catTotals} />
      <div className="monthly-content">
        {loading && !summary ? <PageSkeleton label="טוען את החודש שלך…" /> : (
          <>
            <div id="sec-summary" className="summary-block">
              <KpiRow summary={summary} />
              {summary && (
                <section className="overview">
                  <div className="panel reveal">
                    <h2>התפלגות הוצאות</h2>
                    {summary.expense > 0
                      ? <DonutChart data={summary.by_category || []} total={summary.expense} />
                      : <p className="empty-state"><Icon name="donut" /> עדיין אין הוצאות החודש.<br />ברגע שתוסיף, כאן תופיע ההתפלגות.</p>}
                  </div>
                  <div className="panel reveal">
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
              budgets={budgets}
              onAddTransaction={onAddTransaction}
              onSetBudget={onSetBudget}
              onDeleteBudget={onDeleteBudget}
              notify={notify}
              onError={onError}
            />
            <UploadPanel id="sec-uploads" onUpload={onUpload} notify={notify} />
            <TransactionsTable
              id="sec-transactions"
              transactions={transactions}
              structure={structure}
              onDelete={onDeleteTransaction}
              onUpdate={onUpdateTransaction}
              onExport={onExport}
              notify={notify}
              onError={onError}
            />
          </>
        )}
      </div>
    </div>
  )
}
