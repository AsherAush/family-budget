import CategoryGrid from '../components/CategoryGrid.jsx'
import DonutChart from '../components/DonutChart.jsx'
import KpiRow from '../components/KpiRow.jsx'
import MonthlySideNav from '../components/MonthlySideNav.jsx'
import MonthlySummaryTable from '../components/MonthlySummaryTable.jsx'
import TransactionsTable from '../components/TransactionsTable.jsx'
import UploadPanel from '../components/UploadPanel.jsx'
import Icon from '../components/icons/Icon.jsx'
import {
  CatGrid, CenterMuted, Content, Empty, KpiGrid, Layout, Overview, Panel,
  Skeleton, SkeletonWrap, SummaryBlock,
} from './MonthlyPage.styles.js'

export function PageSkeleton({ label = 'טוען…' }) {
  return (
    <SkeletonWrap aria-label="טוען">
      <KpiGrid>{[1, 2, 3, 4, 5].map(i => <Skeleton key={i} $height="104px" />)}</KpiGrid>
      <Skeleton $height="240px" />
      <CatGrid>{[1, 2, 3].map(i => <Skeleton key={i} $height="300px" />)}</CatGrid>
      <CenterMuted>{label} <Icon name="sparkles" size={16} /></CenterMuted>
    </SkeletonWrap>
  )
}

/** Monthly page: KPIs, donut + summary, category grid, uploads, transactions. */
export default function MonthlyPage({
  month, summary, structure, subTotals, catTotals, transactions, loading, budgets,
  onAddTransaction, onDeleteTransaction, onUpdateTransaction, onUpload, onError,
  onSetBudget, onDeleteBudget, onExport, notify,
}) {
  return (
    <Layout>
      <MonthlySideNav structure={structure} catTotals={catTotals} />
      <Content>
        {loading && !summary ? <PageSkeleton label="טוען את החודש שלך…" /> : (
          <>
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
