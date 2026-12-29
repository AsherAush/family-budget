import CategoryGrid from '../components/CategoryGrid.jsx'
import DonutChart from '../components/DonutChart.jsx'
import KpiRow from '../components/KpiRow.jsx'
import MonthlySideNav from '../components/MonthlySideNav.jsx'
import MonthlySummaryTable from '../components/MonthlySummaryTable.jsx'
import TransactionsTable from '../components/TransactionsTable.jsx'
import UploadPanel from '../components/UploadPanel.jsx'
import Icon from '../components/icons/Icon.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import {
  Content, Empty, Layout, Overview, Panel, SummaryBlock,
} from './MonthlyPage.styles.js'

/** Monthly page: KPIs, donut + summary, category grid, uploads, transactions. */
export default function MonthlyPage({
  month, summary, structure, subTotals, catTotals, transactions, loading, budgets,
  error, onRetry, budgetsError, budgetsLoading, onRetryExtras,
  onAddTransaction, onDeleteTransaction, onUpdateTransaction, onUpload, onError,
  onSetBudget, onDeleteBudget, onExport, notify,
}) {
  return (
    <Layout>
      <MonthlySideNav structure={structure} catTotals={catTotals} hideTotals={!summary} />
      <Content>
        {loading && !summary ? <PageSkeleton label="טוען את החודש שלך…" />
        : error && !summary ? (
          <ErrorState title="לא הצלחנו לטעון את החודש" message={error} onRetry={onRetry} />
        ) : (
          <>
            {error && (
              <ErrorState compact title="הרענון נכשל, מוצגים הנתונים האחרונים של החודש"
                message={error} onRetry={onRetry} />
            )}
            {budgetsError && (
              <ErrorState compact title="התקציבים לא נטענו"
                message={budgetsError} onRetry={onRetryExtras} />
            )}
            {!budgetsError && budgetsLoading && !budgets?.length && (
              <p role="status" aria-busy="true">טוען תקציבים…</p>
            )}
            <SummaryBlock id="sec-summary">
              <KpiRow summary={summary} />
              {summary && (
                <Overview>
                  <Panel>
                    <h2>התפלגות הוצאות</h2>
                    {summary.expense > 0
                      ? <DonutChart data={summary.by_category || []} total={summary.expense} />
                      : <Empty><Icon name="donut" /> עדיין אין הוצאות החודש.<br />ברגע שתוסיף, כאן תופיע ההתפלגות.</Empty>}
                  </Panel>
                  <Panel>
                    <h2>סיכום הוצאות חודשי</h2>
                    <MonthlySummaryTable summary={summary} />
                  </Panel>
                </Overview>
              )}
            </SummaryBlock>
            <CategoryGrid
              month={month}
              structure={structure}
              summary={summary}
              subTotals={subTotals}
              catTotals={catTotals}
              budgets={budgets}
              transactions={transactions}
              onAddTransaction={onAddTransaction}
              onDeleteTransaction={onDeleteTransaction}
              onSetBudget={onSetBudget}
              onDeleteBudget={onDeleteBudget}
              notify={notify}
              onError={onError}
            />
            <UploadPanel id="sec-uploads" onUpload={onUpload} notify={notify} />
            <TransactionsTable
              id="sec-transactions"
              month={month}
              transactions={transactions}
              structure={structure}
              onDelete={onDeleteTransaction}
              onUpdate={onUpdateTransaction}
              onDuplicate={onAddTransaction}
              onExport={onExport}
              notify={notify}
              onError={onError}
            />
          </>
        )}
      </Content>
    </Layout>
  )
}
