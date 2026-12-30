import { Suspense, lazy } from 'react'
import { LoadingText, LoadingWrap, PageEnter, Spinner } from './PageRouter.styles.js'

// Each page is its own chunk, fetched on first visit (React.lazy).
// A failed chunk load surfaces in the ErrorBoundary wrapping PageRouter.
const AnnualPage = lazy(() => import('../pages/AnnualPage.jsx'))
const BalancePage = lazy(() => import('../pages/BalancePage.jsx'))
const HomePage = lazy(() => import('../pages/HomePage.jsx'))
const InsightsPage = lazy(() => import('../pages/InsightsPage.jsx'))
const MonthlyPage = lazy(() => import('../pages/MonthlyPage.jsx'))
const RecurringPage = lazy(() => import('../pages/RecurringPage.jsx'))
const BudgetsPage = lazy(() => import('../pages/BudgetsPage.jsx'))
const GoalsPage = lazy(() => import('../pages/GoalsPage.jsx'))
const SettingsPage = lazy(() => import('../pages/SettingsPage.jsx'))
const GuidePage = lazy(() => import('../pages/GuidePage.jsx'))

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
  page, month, year, monthData, extras, annualData, balanceData, goalsData, services,
  theme, setTheme, navigate, notify, restoreDeleted, onError, actions, email, displayName, onLogout,
  households, activeHouseholdId, activeHousehold, onSelectHousehold, refreshHouseholds,
  onStartTour,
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
          transactionService={services.transactionService}
          structure={monthData.structure}
          month={month}
          loading={monthData.loading}
          error={monthData.error}
          onRetry={monthData.reload}
          extrasError={extras.error}
          onRetryExtras={extras.reload}
          extrasLoading={extras.loading}
          goalsError={goalsData.error}
          onRetryGoals={goalsData.reload}
          goalsLoading={goalsData.loading}
          onNavigate={navigate}
          onAddTransaction={withExtrasReload(monthData.addTransaction)}
          onUpdateTransaction={withExtrasReload(monthData.updateTransaction)}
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
          transactionService={services.transactionService}
          loading={monthData.loading}
          error={monthData.error}
          onRetry={monthData.reload}
          budgets={extras.budgets}
          budgetsError={extras.errors.budgets}
          budgetsLoading={extras.loading}
          onRetryExtras={extras.reload}
          onAddTransaction={withExtrasReload(monthData.addTransaction)}
          onDeleteTransaction={withExtrasReload(monthData.deleteTransaction)}
          onRestoreTransaction={snap => restoreDeleted('transaction', snap)}
          onRestoreBudget={snap => restoreDeleted('budget', snap)}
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
          month={month}
          loading={extras.loading}
          summaryError={monthData.error}
          onRetrySummary={monthData.reload}
          insightsError={extras.errors.insights}
          onRetry={extras.reload}
          onNavigate={navigate}
        />
      )}
      {page === 'recurring' && (
        <RecurringPage
          recurring={extras.recurring}
          structure={monthData.structure}
          month={month}
          loading={extras.loading}
          error={extras.errors.recurring}
          onRetry={extras.reload}
          onAdd={extras.addRecurring}
          onDelete={extras.deleteRecurring}
          onRestore={snap => restoreDeleted('recurring', snap)}
          onGenerate={handleGenerateRecurring}
          notify={notify}
          onError={onError}
        />
      )}
      {page === 'budgets' && (
        <BudgetsPage
          budgets={extras.budgets}
          structure={monthData.structure}
          month={month}
          loading={extras.loading}
          error={extras.errors.budgets}
          onRetry={extras.reload}
          onSetBudget={extras.setBudget}
          onDeleteBudget={extras.deleteBudget}
          onRestoreBudget={snap => restoreDeleted('budget', snap)}
          notify={notify}
          onError={onError}
        />
      )}
      {page === 'goals' && (
        <GoalsPage
          goals={goalsData.goals}
          loading={goalsData.loading}
          error={goalsData.error}
          onRetry={goalsData.reload}
          onAdd={goalsData.addGoal}
          onUpdate={goalsData.updateGoal}
          onDelete={goalsData.deleteGoal}
          onRestore={snap => restoreDeleted('goal', snap)}
          notify={notify}
          onError={onError}
        />
      )}
      {page === 'annual' && (
        <AnnualPage
          year={year}
          annual={annualData.annual}
          loading={annualData.loading}
          error={annualData.error}
          onRetry={annualData.reload}
          onNavigate={navigate}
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
          onRestore={snap => restoreDeleted('balance', snap)}
          notify={notify}
          onError={onError}
        />
      )}
      {page === 'settings' && (
        <SettingsPage
          theme={theme}
          onThemeChange={setTheme}
          email={email}
          displayName={displayName}
          onLogout={onLogout}
          onExport={() => services.exportService.downloadCsv()}
          onDeleteImported={handleDeleteImported}
          onDeleteAll={handleDeleteAll}
          onChangePassword={services.authService.changePassword}
          categoryRuleService={services.categoryRuleService}
          authService={services.authService}
          adminService={services.adminService}
          householdService={services.householdService}
          households={households}
          activeHouseholdId={activeHouseholdId}
          activeHousehold={activeHousehold}
          onSelectHousehold={onSelectHousehold}
          refreshHouseholds={refreshHouseholds}
          backupService={services.backupService}
          reminderService={services.reminderService}
          importService={services.importService}
          transactionService={services.transactionService}
          onRestored={() => {
            monthData.reload(); extras.reload()
            goalsData.reload(); balanceData.reload()
          }}
          onError={onError}
          notify={notify}
          onStartTour={onStartTour}
        />
      )}
      {page === 'guide' && <GuidePage onStartTour={onStartTour} />}
      </Suspense>
    </PageEnter>
  )
}
