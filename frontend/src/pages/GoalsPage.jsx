import GoalsPanel from '../components/goals/GoalsPanel.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import { PageContext, PageStack } from '../components/ui/layout.js'

/** Savings goals page — independent of the viewed month, so the top
    bar shows no period picker here. */
export default function GoalsPage({
  goals, loading, error, onRetry, onAdd, onUpdate, onDelete, onRestore, notify, onError,
}) {
  if (loading && !goals?.length && !error) {
    return <PageSkeleton label="טוען את יעדי החיסכון…" />
  }
  return (
    <PageStack data-tour="page-goals">
      <PageContext>היעדים עצמאיים, ללא תלות בחודש הנצפה</PageContext>
      <GoalsPanel
        goals={goals}
        loading={loading}
        error={error}
        onRetry={onRetry}
        onAdd={onAdd}
        onUpdate={onUpdate}
        onDelete={onDelete}
        onRestore={onRestore}
        notify={notify}
        onError={onError}
      />
    </PageStack>
  )
}
