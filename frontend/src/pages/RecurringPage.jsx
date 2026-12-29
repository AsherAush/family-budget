import RecurringPanel from '../components/RecurringPanel.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import { PageContext, PageStack } from '../components/ui/layout.js'
import { monthLabel } from '../utils/format.js'

/** Recurring templates page. The templates themselves are timeless;
    "צור תנועות" generates into the viewed month. */
export default function RecurringPage({
  recurring, structure, month, loading, error, onRetry,
  onAdd, onDelete, onRestore, onGenerate, notify, onError,
}) {
  if (loading && !recurring.length && !error) {
    return <PageSkeleton label="טוען את התנועות הקבועות…" />
  }
  return (
    <PageStack data-tour="page-recurring">
      <PageContext>
        התבניות קבועות בכל חודש · יצירת התנועות תהיה ל{monthLabel(month)}
      </PageContext>
      <RecurringPanel
        recurring={recurring}
        loading={loading}
        error={error}
        onRetry={onRetry}
        structure={structure}
        month={month}
        onAdd={onAdd}
        onDelete={onDelete}
        onRestore={onRestore}
        onGenerate={onGenerate}
        notify={notify}
        onError={onError}
      />
    </PageStack>
  )
}
