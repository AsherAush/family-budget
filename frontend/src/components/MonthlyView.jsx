import BudgetsOverview from './BudgetsOverview.jsx'
import CategoryGrid from './CategoryGrid.jsx'
import DangerZone from './DangerZone.jsx'
import DonutChart from './DonutChart.jsx'
import InsightsPanel from './InsightsPanel.jsx'
import KpiRow from './KpiRow.jsx'
import MonthlySideNav from './MonthlySideNav.jsx'
import MonthlySummaryTable from './MonthlySummaryTable.jsx'
import RecurringPanel from './RecurringPanel.jsx'
import TransactionsTable from './TransactionsTable.jsx'
import UploadPanel from './UploadPanel.jsx'

function Skeleton() {
  return (
    <div className="skeleton-wrap" aria-label="טוען">
      <div className="kpis">{[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton kpi-skel" />)}</div>
      <div className="skeleton panel-skel" />
      <div className="cat-grid">{[1, 2, 3].map(i => <div key={i} className="skeleton card-skel" />)}</div>
      <p className="muted center">טוען את החודש שלך… ✨</p>
    </div>
  )
}

/**
 * Composition of the monthly tab; all data arrives via props.
 * Order matches the side nav: summary, insights, categories,
 * recurring/budgets, uploads, transactions, settings.
 */
export default function MonthlyView({
  summary, structure, subTotals, catTotals, transactions, month, loading,
  insights, budgets, recurring,
  onAddTransaction, onDeleteTransaction, onUpdateTransaction, onUpload, onError,
  onDeleteImported, onDeleteAll, onSetBudget, onDeleteBudget,
  onAddRecurring, onDeleteRecurring, onGenerateRecurring, onExport, notify,
}) {
  return (
    <div className="monthly-layout">
      <MonthlySideNav structure={structure} catTotals={catTotals} />
      <div className="monthly-content">
        {loading && !summary ? <Skeleton /> : (
          <>
            <div id="sec-summary" className="summary-block">
              <KpiRow summary={summary} />
              {summary && (
                <section className="overview">
                  <div className="panel reveal">
                    <h2>התפלגות הוצאות</h2>
                    {summary.expense > 0
                      ? <DonutChart data={summary.by_category || []} total={summary.expense} />
                      : <p className="empty-state">🍩 עדיין אין הוצאות החודש.<br />ברגע שתוסיף, כאן תופיע ההתפלגות.</p>}
                  </div>
                  <div className="panel reveal">
                    <h2>סיכום הוצאות חודשי</h2>
                    <MonthlySummaryTable summary={summary} />
                    <BudgetsOverview budgets={budgets} />
                  </div>
                </section>
              )}
            </div>
            <InsightsPanel id="sec-insights" insights={insights} summary={summary} />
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
            <RecurringPanel
              id="sec-recurring"
              recurring={recurring}
              structure={structure}
              month={month}
              onAdd={onAddRecurring}
              onDelete={onDeleteRecurring}
              onGenerate={onGenerateRecurring}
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
            <DangerZone id="sec-settings" onDeleteImported={onDeleteImported} onDeleteAll={onDeleteAll} onError={onError} notify={notify} />
          </>
        )}
      </div>
    </div>
  )
}
