import { useRef, useState } from 'react'
import Icon from './icons/Icon.jsx'
import { DangerActions, DangerButton, DangerPanel, Intro, UploadMsg } from './DangerZone.styles.js'

/** Settings / danger zone: permanent data deletion with confirmations. */
export default function DangerZone({ id, onDeleteImported, onDeleteAll, onError, notify }) {
  const [busy, setBusy] = useState('')
  const inFlight = useRef(false)
  const [msg, setMsg] = useState('')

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

  const deleteImported = () => {
    if (inFlight.current) return
    if (!window.confirm('למחוק לצמיתות את כל התנועות שיובאו מהבנק ומחשבוניות?\nתנועות שהוספת ידנית יישארו. אי אפשר לשחזר.')) return
    run('imported', onDeleteImported,
      r => `נמחקו ${r.deleted} תנועות מיובאות לצמיתות`)
  }

  const deleteAll = () => {
    if (inFlight.current) return
    if (!window.confirm('למחוק את כל הנתונים לצמיתות?\nכל התנועות וכל המאזן (נכסים והתחייבויות) יימחקו מהדאטה־בייס. אי אפשר לשחזר.')) return
    const typed = window.prompt('לאישור סופי, כתוב: מחק הכל')
    if (typed !== 'מחק הכל') { setMsg('המחיקה בוטלה, לא נמחק כלום.'); return }
    run('all', onDeleteAll,
      r => `נמחקו ${r.deleted_transactions} תנועות ו־${r.deleted_balance_items} פריטי מאזן לצמיתות`)
  }

  return (
    <DangerPanel id={id}>
      <h2><Icon name="settings" /> הגדרות ומחיקת נתונים</h2>
      <Intro>מחיקה כאן היא לצמיתות מהדאטה־בייס, בלי אפשרות שחזור.</Intro>
      <DangerActions>
        <DangerButton disabled={!!busy} onClick={deleteImported}>
          <Icon name="trash" size={16} /> {busy === 'imported' ? 'מוחק…' : 'מחק נתוני ייבוא'}
          <small>רק תנועות מהבנק ומחשבוניות, הידניות נשארות</small>
        </DangerButton>
        <DangerButton $strong disabled={!!busy} onClick={deleteAll}>
          <Icon name="alert" size={16} /> {busy === 'all' ? 'מוחק…' : 'מחק את כל הנתונים'}
          <small>כל התנועות והמאזן, התחלה נקייה</small>
        </DangerButton>
      </DangerActions>
      {msg && <UploadMsg>{msg}</UploadMsg>}
    </DangerPanel>
  )
}
