import { useState } from 'react'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { monthLabel, thisMonth } from '../../utils/format.js'
import PeriodPicker from '../shell/PeriodPicker.jsx'
import { Button } from '../ui/Button.jsx'
import { Muted } from '../ui/text.js'
import { Row } from './RemindersPanel.styles.js'

/** Pick a month and send its data (summary + CSV) to the user's email now. */
export default function MonthEmailPanel({ reminderService, notify, onError }) {
  const [month, setMonth] = useState(thisMonth())
  const { busy, run, isBusy } = useAsyncAction()

  const send = async () => {
    if (isBusy()) return
    try {
      await run(async () => {
        await reminderService.sendMonthEmail(month)
        notify('נתוני ' + monthLabel(month) + ' נשלחו למייל')
      })
    } catch (e) { onError(e.message) }
  }

  return (
    <>
      <h3>שליחת נתוני חודש למייל</h3>
      <Muted as="p">
        בחר חודש, ותקבל למייל סיכום שלו עם קובץ CSV של כל התנועות.
      </Muted>
      <Row>
        <PeriodPicker mode="month" value={month} onChange={setMonth} />
        <Button type="button" $variant="primary" $loading={busy}
          disabled={busy} onClick={send}>
          {busy ? 'שולח…' : 'שליחת נתוני החודש למייל'}
        </Button>
      </Row>
    </>
  )
}
