import { useRef, useState } from 'react'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import Dialog from './ui/Dialog.jsx'
import { useConfirmDialog } from './ui/useConfirmDialog.jsx'
import { Input } from './ui/fields.js'
import {
  DangerActions, DangerButton, DangerPanel, Intro, TypedField,
  TypedLabel, UploadMsg,
} from './DangerZone.styles.js'

const TYPED_GATE = 'מחק הכל'

/**
 * Settings danger zone: permanent deletion behind ConfirmDialog,
 * with the typed gate preserved for delete-all. Copy states exactly
 * what is deleted and what survives:
 * - imported: only bank/invoice transactions; manual and
 *   recurring-generated transactions stay.
 * - all: every transaction, all balance items and learned rules;
 *   the account, budgets, recurring templates and goals survive.
 */
export default function DangerZone({ onDeleteImported, onDeleteAll, onError, notify }) {
  const [busy, setBusy] = useState('')
  const inFlight = useRef(false)
  const [msg, setMsg] = useState('')
  const [typedOpen, setTypedOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [confirm, confirmDialog] = useConfirmDialog()
  const typedInputRef = useRef(null)

  const run = async (kind, action, successText) => {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(kind); setMsg('')
    try {
      const result = await action()
      const text = successText(result)
      setMsg(text)
      notify?.(text, 'info')
    } catch (e) {
      onError(e.message)
    } finally {
      inFlight.current = false
      setBusy('')
    }
  }

  const deleteImported = async () => {
    if (inFlight.current) return
    const ok = await confirm({
      title: 'מחיקת נתוני ייבוא',
      message: 'למחוק לצמיתות את כל התנועות שיובאו מדפי בנק ומחשבוניות? תנועות שהוספת ידנית ותנועות שנוצרו מקבועות יישארו. אי אפשר לשחזר.',
      confirmLabel: 'מחק נתוני ייבוא',
      danger: true,
    })
    if (!ok) return
    run('imported', onDeleteImported,
      r => `נמחקו ${r.deleted} תנועות מיובאות לצמיתות`)
  }

  const confirmDeleteAll = () => {
    if (typed !== TYPED_GATE || inFlight.current) return
    setTypedOpen(false)
    setTyped('')
    run('all', onDeleteAll, r =>
      `נמחקו ${r.deleted_transactions} תנועות, ${r.deleted_balance_items} פריטי מאזן ו־${r.deleted_category_rules} כללים נלמדים לצמיתות`)
  }

  return (
    <DangerPanel>
      <h3><Icon name="alert" size={18} /> אזור סכנה — מחיקת נתונים</h3>
      <Intro>
        מחיקה כאן היא לצמיתות, בלי אפשרות שחזור. מומלץ לייצא קודם את
        התנועות ל־CSV. החשבון עצמו לא נמחק באף אחת מהאפשרויות.
      </Intro>
      <DangerActions>
        <DangerButton type="button" disabled={!!busy} onClick={deleteImported}>
          <Icon name="trash" size={16} /> {busy === 'imported' ? 'מוחק…' : 'מחק נתוני ייבוא'}
          <small>
            נמחק: רק תנועות מדפי בנק ומחשבוניות.
            נשאר: תנועות ידניות ומקבועות, מאזן, תקציבים, קבועות ויעדים.
          </small>
        </DangerButton>
        <DangerButton type="button" $strong disabled={!!busy}
          onClick={() => { setTyped(''); setTypedOpen(true) }}>
          <Icon name="alert" size={16} /> {busy === 'all' ? 'מוחק…' : 'מחק את כל הנתונים'}
          <small>
            נמחק: כל התנועות, כל המאזן וכל הכללים הנלמדים.
            נשאר: החשבון, התקציבים, התבניות הקבועות ויעדי החיסכון.
          </small>
        </DangerButton>
      </DangerActions>
      {msg && <UploadMsg role="status">{msg}</UploadMsg>}
      {confirmDialog}
      <Dialog
        open={typedOpen}
        onClose={() => setTypedOpen(false)}
        title="מחיקת כל הנתונים לצמיתות"
        icon="alert"
        description="יימחקו כל התנועות, כל פריטי המאזן (נכסים והתחייבויות) וכל הכללים הנלמדים. החשבון, התקציבים, התבניות הקבועות ויעדי החיסכון יישארו. אי אפשר לשחזר."
        dismissible={!busy}
        initialFocusRef={typedInputRef}
        footer={(
          <>
            <Button type="button" $variant="ghost" disabled={!!busy}
              onClick={() => setTypedOpen(false)}>
              ביטול
            </Button>
            <Button type="button" $variant="danger" $loading={busy === 'all'}
              disabled={typed !== TYPED_GATE || !!busy}
              onClick={confirmDeleteAll}>
              מחק הכל לצמיתות
            </Button>
          </>
        )}
      >
        <TypedField>
          <TypedLabel htmlFor="danger-typed-gate">
            לאישור סופי, כתוב: {TYPED_GATE}
          </TypedLabel>
          <Input id="danger-typed-gate" ref={typedInputRef} value={typed}
            autoComplete="off" disabled={!!busy}
            onChange={e => setTyped(e.target.value)} />
        </TypedField>
      </Dialog>
    </DangerPanel>
  )
}
