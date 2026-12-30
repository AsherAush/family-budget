import { useState } from 'react'
import CategoryGrid from '../components/CategoryGrid.jsx'
import DonutChart from '../components/DonutChart.jsx'
import KpiRow from '../components/KpiRow.jsx'
import MonthlySideNav from '../components/MonthlySideNav.jsx'
import TransactionsTable from '../components/TransactionsTable.jsx'
import UploadPanel from '../components/UploadPanel.jsx'
import Icon from '../components/icons/Icon.jsx'
import AddTransactionDialog from '../components/shell/AddTransactionDialog.jsx'
import { Button } from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import Panel from '../components/ui/Panel.jsx'
import { monthLabel } from '../utils/format.js'
import {
  Content, ContextLine, Layout, PageHead, SummaryBlock,
} from './MonthlyPage.styles.js'

/**
 * Monthly page: a prominent in-page add action (the same dialog as
 * the global shell add, dated in the viewed month), income / expense /
 * saving / balance summaries, ONE expense-distribution view (donut
 * with the full legend incl. amounts, percents and total — the old
 * duplicate summary table is gone), the category grid (zero
 * categories collapsed), the import section, and transactions with
 * search/filter at the top of their section. The side nav is the
 * second navigation level inside the content.
 */
export default function MonthlyPage({
  month, summary, structure, subTotals, catTotals, transactions, loading, budgets,
  error, onRetry, budgetsError, budgetsLoading, onRetryExtras,
  onAddTransaction, onDeleteTransaction, onRestoreTransaction,
  onUpdateTransaction, onUpload, onError,
  onSetBudget, onDeleteBudget, onRestoreBudget, onExport, notify, transactionService,
}) {
  const [addOpen, setAddOpen] = useState(false)
  const openAdd = () => setAddOpen(true)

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
            <PageHead>
              <ContextLine>
                הכנסות, הוצאות, חיסכון ומאזן ל{monthLabel(month)}.
                הוספה מתוארכת לחודש הנצפה.
              </ContextLine>
              <Button $variant="primary" $size="lg" onClick={openAdd}>
                <Icon name="plus" size={18} /> הוספת תנועה
              </Button>
            </PageHead>
            <SummaryBlock id="sec-summary">
              <KpiRow summary={summary} />
              {summary && (
                <Panel title="התפלגות הוצאות" icon="donut">
                  {summary.expense > 0 ? (
                    <DonutChart data={summary.by_category || []} total={summary.expense} />
                  ) : (
                    <EmptyState
                      compact
                      icon="donut"
                      title="עדיין אין הוצאות החודש"
                      description="ברגע שתתווסף הוצאה, כאן תופיע ההתפלגות לפי קטגוריות עם סכומים ואחוזים."
                      action={(
                        <Button $variant="soft" onClick={openAdd}>
                          <Icon name="plus" size={16} /> הוספת הוצאה
                        </Button>
                      )}
                    />
                  )}
                </Panel>
              )}
            </SummaryBlock>
            <div data-tour="monthly-grid">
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
              onRestoreTransaction={onRestoreTransaction}
              onRestoreBudget={onRestoreBudget}
              onSetBudget={onSetBudget}
              onDeleteBudget={onDeleteBudget}
              notify={notify}
              onError={onError}
            />
            </div>
            <UploadPanel id="sec-uploads" onUpload={onUpload} notify={notify} />
            <TransactionsTable
              id="sec-transactions"
              month={month}
              transactions={transactions}
              structure={structure}
              onDelete={onDeleteTransaction}
              onRestore={onRestoreTransaction}
              onUpdate={onUpdateTransaction}
              onDuplicate={onAddTransaction}
              onExport={onExport}
              onAddClick={openAdd}
              notify={notify}
              onError={onError}
              transactionService={transactionService}
            />
          </>
        )}
      </Content>
      {addOpen && (
        <AddTransactionDialog
          month={month}
          structure={structure}
          onAdd={onAddTransaction}
          onClose={() => setAddOpen(false)}
          notify={notify}
        />
      )}
    </Layout>
  )
}
