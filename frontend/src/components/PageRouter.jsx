import AnnualPage from '../pages/AnnualPage.jsx'
import BalancePage from '../pages/BalancePage.jsx'
import HomePage from '../pages/HomePage.jsx'
import InsightsPage from '../pages/InsightsPage.jsx'
import MonthlyPage from '../pages/MonthlyPage.jsx'
import PlanningPage from '../pages/PlanningPage.jsx'
import SettingsPage from '../pages/SettingsPage.jsx'
import { PageEnter } from './PageRouter.styles.js'

/** Renders the active page, mapping the grouped props object to each page. */
export default function PageRouter({
  page, month, monthData, extras, balanceData, goalsData, services,
  year, setYear, annual, theme, setTheme,
  navigate, notify, onError, actions,
}) {
  const {
    handleUpload, withExtrasReload, handleGenerateRecurring,
    handleDeleteImported, handleDeleteAll,
  } = actions

  return (
    <PageEnter key={page}>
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
          summary={monthData.summary}
          structure={monthData.structure}
          subTotals={monthData.subTotals}
          catTotals={monthData.catTotals}
          transactions={monthData.txs}
          loading={monthData.loading}
          budgets={extras.budgets}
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
          onNavigate={navigate}
        />
      )}
      {page === 'planning' && (
        <PlanningPage
          recurring={extras.recurring}
          budgets={extras.budgets}
          structure={monthData.structure}
          month={month}
          onAddRecurring={extras.addRecurring}
          onDeleteRecurring={extras.deleteRecurring}
          onGenerateRecurring={handleGenerateRecurring}
          onSetBudget={extras.setBudget}
          goals={goalsData.goals}
          onAddGoal={goalsData.addGoal}
          onUpdateGoal={goalsData.updateGoal}
          onDeleteGoal={goalsData.deleteGoal}
          notify={notify}
          onError={onError}
        />
      )}
      {page === 'annual' && (
        <AnnualPage year={year} onYearChange={setYear} annual={annual} />
      )}
      {page === 'balance' && (
        <BalancePage
          balance={balanceData.balance}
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
    </PageEnter>
  )
}
