import { useRef, useState } from 'react'
import { CAT_ICONS, TYPE_META } from '../domain/constants.js'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { fmt, monthLabel } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'
import RecurringForm from './recurring/RecurringForm.jsx'
import { Button } from './ui/Button.jsx'
import EmptyState from './ui/EmptyState.jsx'
import ErrorState from './ui/ErrorState.jsx'
import { useConfirmDialog } from './ui/useConfirmDialog.jsx'
import {
  DayBadge, DeleteButton, FormBox, GenerateScope, HeadActions, Intro,
  Note, PanelHead, PanelTitle, RecurringAmount, RecurringItem,
  RecurringList, RecurringName, RecurringPanelCard,
} from './RecurringPanel.styles.js'

/**
 * Recurring templates: add form above the list (behind an add
 * button), generate into the viewed month, delete with confirm.
 * There is no edit endpoint for templates, so changing one means
 * deleting and re-adding — the intro says so instead of faking it.
 */
export default function RecurringPanel({
  recurring, structure, month, loading, error, onRetry,
  onAdd, onDelete, onGenerate, notify, onError,
}) {
  const [formOpen, setFormOpen] = useState(false)
  const { busy, run, isBusy } = useAsyncAction()
  const [deletingId, setDeletingId] = useState(null)
  const deleting = useRef(false)
  const [confirm, confirmDialog] = useConfirmDialog()
  const viewedMonth = monthLabel(month)

  const generate = async () => {
    if (isBusy()) return
    try {
      await run(async () => {
        const result = await onGenerate()
        notify(
          result.created
            ? `נוצרו ${result.created} תנועות קבועות ל${viewedMonth}`
            : `לא נוצרו תנועות חדשות ל${viewedMonth} — הן כנראה כבר נוצרו`,
          result.created ? 'success' : 'info',
        )
      })
    } catch (err) { onError(err.message) }
  }

  const remove = async r => {
    if (deleting.current) return
    const ok = await confirm({
      title: 'מחיקת תנועה קבועה',
      message: `למחוק את התבנית "${r.subcategory || r.category}" (${fmt(r.amount)} ב־${r.day_of_month} לחודש)? תנועות שכבר נוצרו ממנה לא יימחקו.`,
      confirmLabel: 'מחק תבנית',
      danger: true,
    })
    if (!ok) return
    deleting.current = true
    setDeletingId(r.id)
    try { await onDelete(r.id); notify('התבנית נמחקה', 'info') }
    catch (err) { onError(err.message) }
    finally { deleting.current = false; setDeletingId(null) }
  }

  return (
    <RecurringPanelCard>
      <PanelHead>
        <PanelTitle><Icon name="repeat" /> תנועות קבועות</PanelTitle>
        <HeadActions>
          <Button type="button" $variant="soft" aria-expanded={formOpen}
            onClick={() => setFormOpen(open => !open)}>
            <Icon name="plus" size={16} /> הוסף קבועה
          </Button>
          <Button type="button" $variant="primary" $loading={busy}
            disabled={busy || !recurring.length} onClick={generate}>
            {busy ? 'יוצר…' : <><Icon name="zap" size={16} /> צור תנועות ל{viewedMonth}</>}
          </Button>
        </HeadActions>
      </PanelHead>
      <Intro>
        שכר דירה, משכורת, מנויים — מגדירים תבנית פעם אחת, ובלחיצה היא נכנסת
        כתנועה לחודש הנצפה. לשינוי תבנית קיימת מוחקים אותה ומוסיפים מחדש.
      </Intro>
      <GenerateScope>
        {recurring.length
          ? `היצירה מוסיפה תנועות ל${viewedMonth} בלבד, לפי היום שנקבע בכל תבנית. תנועות שכבר נוצרו לא ייווצרו שוב.`
          : 'כדי ליצור תנועות לחודש, קודם מוסיפים לפחות תבנית אחת.'}
      </GenerateScope>
      {formOpen && (
        <FormBox>
          <RecurringForm structure={structure} onAdd={onAdd} notify={notify}
            onError={onError} onDone={() => setFormOpen(false)} />
        </FormBox>
      )}
      {error && !recurring.length ? (
        <ErrorState title="לא הצלחנו לטעון את התנועות הקבועות"
          message={error} onRetry={onRetry} />
      ) : loading && !recurring.length ? (
        <EmptyState icon="repeat" title="טוען תנועות קבועות…" />
      ) : recurring.length ? (
        <>
          {error && (
            <ErrorState compact title="הרענון נכשל, מוצגות הקבועות האחרונות"
              message={error} onRetry={onRetry} />
          )}
          <RecurringList>
            {recurring.map(r => (
              <RecurringItem key={r.id}>
                <RecurringName>
                  {CAT_ICONS[r.category]
                    ? <CategoryIcon category={r.category} size={16} />
                    : <Icon name={TYPE_META[r.type]?.icon || 'tag'} size={16} />}
                  {r.subcategory || r.category}
                  {r.note ? <Note>· {r.note}</Note> : null}
                </RecurringName>
                <DayBadge>ב־{r.day_of_month} לחודש</DayBadge>
                <RecurringAmount $type={r.type}>
                  {r.type === 'expense' ? '−' : '+'}{fmt(r.amount)}
                </RecurringAmount>
                <DeleteButton type="button" disabled={deletingId !== null}
                  aria-label={'מחיקת התנועה הקבועה ' + (r.subcategory || r.category)}
                  onClick={() => remove(r)}>
                  <Icon name="trash" size={16} />
                </DeleteButton>
              </RecurringItem>
            ))}
          </RecurringList>
        </>
      ) : (
        <EmptyState
          icon="sprout"
          title="עדיין אין תנועות קבועות"
          description="הוסף את הראשונה — למשל שכר דירה, משכורת או מנוי חודשי — ואז אפשר יהיה ליצור אותה לכל חודש בלחיצה."
          action={!formOpen && (
            <Button type="button" $variant="primary" onClick={() => setFormOpen(true)}>
              <Icon name="plus" size={16} /> הוסף קבועה ראשונה
            </Button>
          )}
        />
      )}
      {confirmDialog}
    </RecurringPanelCard>
  )
}
