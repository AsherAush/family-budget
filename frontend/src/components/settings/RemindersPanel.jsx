import { useEffect, useState } from 'react'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { Button } from '../ui/Button.jsx'
import { Muted } from '../ui/text.js'
import CustomRemindersPanel from './CustomRemindersPanel.jsx'
import MonthEmailPanel from './MonthEmailPanel.jsx'
import { Row, TimeInput, Wrap } from './RemindersPanel.styles.js'

const ITEMS = [
  ['daily_enabled', 'תזכורת יומית לעדכן הוצאות', 'daily_time'],
  ['friday_enabled', 'תזכורת יום שישי + סיכום שבועי', 'friday_time'],
  ['budget_alert_enabled', 'התראה על חריגה מתקציב'],
  ['recurring_alert_enabled', 'תשלום קבוע שמתקרב (יומיים לפני)'],
  ['monthly_summary_enabled', 'סיכום חודשי בתחילת חודש'],
  ['income_alert_enabled', 'התראה כשנכנסת הכנסה / משכורת'],
  ['backup_enabled', 'גיבוי אוטומטי למייל (שבועי, יום שישי)', 'backup_time'],
]

/** Email reminders: per-user on/off + time, saved to the server. */
export default function RemindersPanel({ reminderService, notify, onError }) {
  const [settings, setSettings] = useState(null)
  const { busy, run, isBusy } = useAsyncAction()

  useEffect(() => {
    reminderService.get().then(setSettings).catch(e => onError(e.message))
  }, [reminderService]) // eslint-disable-line

  if (!settings) return null
  const set = (key, value) => setSettings(s => ({ ...s, [key]: value }))

  const save = async () => {
    if (isBusy()) return
    try {
      await run(async () => {
        setSettings(await reminderService.save(settings))
        notify('התזכורות נשמרו')
      })
    } catch (e) { onError(e.message) }
  }

  return (
    <Wrap>
      <h3>תזכורות במייל</h3>
      <Muted as="p">
        התזכורות נשלחות למייל של החשבון שלך, לפי מה שתבחר כאן.
        {!settings.email_configured &&
          ' שים לב: שליחת מייל עדיין לא הוגדרה בשרת, אז עד להגדרה התזכורות לא יישלחו בפועל.'}
      </Muted>
      {ITEMS.map(([key, label, timeKey]) => (
        <Row key={key}>
          <label>
            <input type="checkbox" checked={!!settings[key]} disabled={busy}
              onChange={e => set(key, e.target.checked)} />
            {label}
          </label>
          {timeKey && settings[key] && (
            <TimeInput type="time" value={settings[timeKey]} disabled={busy}
              aria-label={'שעה: ' + label}
              onChange={e => set(timeKey, e.target.value)} />
          )}
        </Row>
      ))}
      <Button type="button" $variant="primary" $loading={busy}
        disabled={busy} onClick={save}>
        {busy ? 'שומר…' : 'שמירת תזכורות'}
      </Button>
      <MonthEmailPanel reminderService={reminderService}
        notify={notify} onError={onError} />
      <CustomRemindersPanel reminderService={reminderService}
        notify={notify} onError={onError} />
    </Wrap>
  )
}
