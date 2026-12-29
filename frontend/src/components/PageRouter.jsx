import { Suspense, lazy } from 'react'
import { LoadingText, LoadingWrap, PageEnter, Spinner } from './PageRouter.styles.js'

// Each page is its own chunk, fetched on first visit (React.lazy).
// A failed chunk load surfaces in the ErrorBoundary wrapping PageRouter.
const AnnualPage = lazy(() => import('../pages/AnnualPage.jsx'))
const BalancePage = lazy(() => import('../pages/BalancePage.jsx'))
const HomePage = lazy(() => import('../pages/HomePage.jsx'))
const InsightsPage = lazy(() => import('../pages/InsightsPage.jsx'))
const MonthlyPage = lazy(() => import('../pages/MonthlyPage.jsx'))
const PlanningPage = lazy(() => import('../pages/PlanningPage.jsx'))
const SettingsPage = lazy(() => import('../pages/SettingsPage.jsx'))

function PageLoading() {
  return (
    <LoadingWrap role="status" aria-live="polite">
      <Spinner aria-hidden="true" />
      <LoadingText>טוען את העמוד…</LoadingText>
    </LoadingWrap>
  )
}

/** Renders the active page, mapping the grouped props object to each page. */
export default function PageRouter({
  page, month, monthData, extras, annualData, balanceData, goalsData, services,
  theme, setTheme, navigate, notify, onError, actions,
}) {
  const {
    handleUpload, withExtrasReload, handleGenerateRecurring,
    handleDeleteImported, handleDeleteAll,
  } = actions

  return (
    <PageEnter key={page}>
      <Suspense fallback={<PageLoading />}>
      {page === 'home' && (
        <HomePage
          summary={monthData.summary}
          insights={extras.insights}
          budgets={extras.budgets}
          goals={goalsData.goals}
          transactions={monthData.txs}
          structure={monthData.structure}
          month={month}
          loading={monthData.loading}
          error={monthData.error}
          onRetry={monthData.reload}
          extrasError={extras.error}
          onRetryExtras={extras.reload}
          goalsError={goalsData.error}
          onRetryGoals={goalsData.reload}
          onNavigate={navigate}
          onAddTransaction={withExtrasReload(monthData.addTransaction)}
          onUpload={handleUpload}
          onGenerateRecurring={handleGenerateRecurring}
          notify={notify}
          onError={onError}
        />
      )}
      {page === 'monthly' && (
        <MonthlyPage
          month={month}
          summary={monthData.summary}
          structure={monthData.structure}
          subTotals={monthData.subTotals}
          catTotals={monthData.catTotals}
          transactions={monthData.txs}
          loading={monthData.loading}
          error={monthData.error}
          onRetry={monthData.reload}
          budgets={extras.budgets}
          budgetsError={extras.errors.budgets}
          budgetsLoading={extras.loading}
          onRetryExtras={extras.reload}
          onAddTransaction={withExtrasReload(monthData.addTransaction)}
          onDeleteTransaction={withExtrasReload(monthData.deleteTransaction)}
          onUpdateTransaction={withExtrasReload(monthData.updateTransaction)}
          onSetBudget={extras.setBudget}
          onDeleteBudget={extras.deleteBudget}
          onExport={() => services.exportService.downloadCsv()}
          notify={notify}
          onUpload={handleUpload}
          onError={onError}
        />
      )}
      {page === 'insights' && (
        <InsightsPage
          insights={extras.insights}
          summary={monthData.summary}
          budgets={extras.budgets}
          loading={extras.loading}
          summaryError={monthData.error}
          onRetrySummary={monthData.reload}
          insightsError={extras.errors.insights}
          budgetsError={extras.errors.budgets}
          onRetry={extras.reload}
          onNavigate={navigate}
        />
      )}
      {page === 'planning' && (
        <PlanningPage
          recurring={extras.recurring}
          budgets={extras.budgets}
          structure={monthData.structure}
          month={month}
          loading={extras.loading}
          recurringError={extras.errors.recurring}
          budgetsError={extras.errors.budgets}
          onRetryExtras={extras.reload}
          onAddRecurring={extras.addRecurring}
          onDeleteRecurring={extras.deleteRecurring}
          onGenerateRecurring={handleGenerateRecurring}
          onSetBudget={extras.setBudget}
          goals={goalsData.goals}
          goalsLoading={goalsData.loading}
          goalsError={goalsData.error}
          onRetryGoals={goalsData.reload}
          onAddGoal={goalsData.addGoal}
          onUpdateGoal={goalsData.updateGoal}
          onDeleteGoal={goalsData.deleteGoal}
          notify={notify}
          onError={onError}
        />
      )}
      {page === 'annual' && (
        <AnnualPage
          year={annualData.year}
          onYearChange={annualData.setYear}
          annual={annualData.annual}
          loading={annualData.loading}
          error={annualData.error}
          onRetry={annualData.reload}
        />
      )}
      {page === 'balance' && (
        <BalancePage
          balance={balanceData.balance}
          loading={balanceData.loading}
          error={balanceData.error}
          onRetry={balanceData.reload}
          onAdd={balanceData.addItem}
          onDelete={balanceData.deleteItem}
          onError={onError}
        />
      )}
      {page === 'settings' && (
        <SettingsPage
          theme={theme}
          onThemeChange={setTheme}
          onExport={() => services.exportService.downloadCsv()}
          onDeleteImported={handleDeleteImported}
          onDeleteAll={handleDeleteAll}
          onChangePassword={services.authService.changePassword}
          onError={onError}
          notify={notify}
        />
      )}
      </Suspense>
    </PageEnter>
  )
}
