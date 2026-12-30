import { useRef, useState } from 'react'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import { Muted } from '../ui/text.js'
import { useConfirmDialog } from '../ui/useConfirmDialog.jsx'
import { BackupActions, ModeRow, ResultBox } from './BackupPanel.styles.js'

const SECTION_LABELS = {
  transactions: 'תנועות', budgets: 'תקציבים', recurring: 'קבועות',
  goals: 'יעדים', balance_items: 'מאזן', category_rules: 'כללים נלמדים',
}

/**
 * Full backup: download every user datum as one JSON file, and
 * restore it later. Merge adds only what is missing (natural-key
 * dedupe on the server); replace wipes current data first and
 * therefore asks for explicit confirmation.
 */
export default function BackupPanel({ backupService, importService, notify, onError, onRestored }) {
  const [mode, setMode] = useState('merge')
  const [result, setResult] = useState(null)
  const fileRef = useRef(null)
  const { busy, run, isBusy } = useAsyncAction()
  const [confirm, confirmDialog] = useConfirmDialog()

  const download = async () => {
    if (isBusy()) return
    try {
      await run(async () => {
        await backupService.download()
        notify('הגיבוי המלא ירד')
      })
    } catch (e) { onError(e.message) }
  }

  const restore = async file => {
    if (!file || isBusy()) return
    let backup
    try {
      backup = JSON.parse(await file.text())
    } catch {
      onError('הקובץ אינו קובץ גיבוי תקין')
      return
    }
    if (mode === 'replace' && !await confirm({
      title: 'החלפת כל הנתונים',
      message: 'כל הנתונים הקיימים בחשבון יימחקו, ובמקומם ישוחזר הגיבוי. אי אפשר לבטל. להמשיך?',
      confirmLabel: 'מחק ושחזר', danger: true,
    })) return
    try {
      await run(async () => {
        const res = await backupService.restore(mode, backup)
        setResult(res)
        notify(mode === 'replace' ? 'הגיבוי שוחזר' : 'הגיבוי מוזג')
        onRestored?.()
      })
    } catch (e) { onError(e.message) }
  }

  return (
    <div>
      <h3>גיבוי מלא ושחזור</h3>
      <Muted as="p">
        קובץ אחד עם כל הנתונים: תנועות, תקציבים, קבועות, יעדים, מאזן
        וכללים נלמדים. אם תמחק הכול בטעות, תוכל לשחזר ממנו.
      </Muted>
      <BackupActions>
        <Button type="button" $variant="primary" $loading={busy}
          disabled={busy} onClick={download}>
          {busy ? 'עובד…' : <><Icon name="download" size={16} /> הורדת גיבוי מלא</>}
        </Button>
      </BackupActions>
      <ModeRow role="group" aria-label="אופן השחזור">
        <label>
          <input type="radio" name="restore-mode" value="merge"
            checked={mode === 'merge'} disabled={busy}
            onChange={() => setMode('merge')} />
          מיזוג: להוסיף רק מה שחסר, לדלג על כפילויות
        </label>
        <label>
          <input type="radio" name="restore-mode" value="replace"
            checked={mode === 'replace'} disabled={busy}
            onChange={() => setMode('replace')} />
          החלפה: למחוק את הקיים ולשחזר מהקובץ
        </label>
      </ModeRow>
      <BackupActions>
        <input ref={fileRef} type="file" accept=".json,application/json"
          aria-label="בחירת קובץ גיבוי" disabled={busy}
          onChange={e => { restore(e.target.files?.[0]); e.target.value = '' }} />
      </BackupActions>
      <BackupActions>
        <Button type="button" disabled={busy} onClick={async () => {
          if (isBusy()) return
          try { await run(async () => { await backupService.emailNow(); notify('הגיבוי נשלח למייל שלך') }) }
          catch (e) { onError(e.message) }
        }}>שליחת גיבוי למייל עכשיו</Button>
      </BackupActions>
      {importService && (
        <div>
          <h3>ייבוא מהאקסל הישן</h3>
          <Muted as="p">קובץ התקציב הישן (לשוניות חודשים): הסכומים ייכנסו כתנועות לשנה הנוכחית, בלי כפילויות.</Muted>
          <input type="file" accept=".xlsx" aria-label="בחירת קובץ אקסל ישן" disabled={busy}
            onChange={async e => {
              const file = e.target.files?.[0]; e.target.value = ''
              if (!file || isBusy()) return
              try { await run(async () => {
                const res = await importService.excel(file, new Date().getFullYear())
                notify('יובאו ' + res.imported + ' תנועות מהאקסל' + (res.skipped ? ', דולגו ' + res.skipped + ' כפילויות' : ''))
                onRestored?.()
              }) } catch (err) { onError(err.message) }
            }} />
        </div>
      )}
      {result && (
        <ResultBox role="status">
          {Object.entries(result.counts).map(([section, counts]) => (
            <div key={section}>
              {SECTION_LABELS[section] || section}: נוספו {counts.imported}
              {counts.skipped ? `, דולגו כפילויות ${counts.skipped}` : ''}
            </div>
          ))}
        </ResultBox>
      )}
      {confirmDialog}
    </div>
  )
}
