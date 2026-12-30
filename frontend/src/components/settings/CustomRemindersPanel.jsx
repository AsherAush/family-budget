import { useEffect, useState } from 'react'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { Button } from '../ui/Button.jsx'
import Select from '../ui/Select.jsx'
import { Muted } from '../ui/text.js'
import { Row, TimeInput } from './RemindersPanel.styles.js'
import { Field, Item, List, TextInput } from './CustomRemindersPanel.styles.js'

const KIND_OPTIONS = [
  { value: 'plain', label: 'תזכורת עם טקסט שלי' },
  { value: 'month_current', label: 'נתוני החודש הנוכחי' },
  { value: 'month_previous', label: 'נתוני החודש הקודם' },
]
const SCHEDULE_OPTIONS = [
  { value: 'weekly', label: 'כל שבוע' },
  { value: 'monthly', label: 'כל חודש' },
  { value: 'once', label: 'פעם אחת בתאריך' },
]
// weekday: Mon=0..Sun=6 (server), labels in Hebrew order starting Sunday
const WEEKDAY_OPTIONS = [
  { value: 6, label: 'יום ראשון' }, { value: 0, label: 'יום שני' },
  { value: 1, label: 'יום שלישי' }, { value: 2, label: 'יום רביעי' },
  { value: 3, label: 'יום חמישי' }, { value: 4, label: 'יום שישי' },
  { value: 5, label: 'יום שבת' },
]
const EMPTY = { text: '', kind: 'plain', schedule: 'weekly', weekday: 4,
  day_of_month: 1, once_date: '', time: '09:00', enabled: true }

function describe(r) {
  const kind = KIND_OPTIONS.find(o => o.value === r.kind)?.label
  const when = r.schedule === 'weekly'
    ? WEEKDAY_OPTIONS.find(o => o.value === r.weekday)?.label
    : r.schedule === 'monthly' ? `ב־${r.day_of_month} בחודש`
    : r.once_date
  return `${r.text || kind} · ${when} · ${r.time}`
}

/** User-created reminders: own day/time/text, or month data by email. */
export default function CustomRemindersPanel({ reminderService, notify, onError }) {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const { busy, run, isBusy } = useAsyncAction()

  const load = () => reminderService.listCustom()
    .then(setItems).catch(e => onError(e.message))
  useEffect(() => { load() }, [reminderService]) // eslint-disable-line

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))
  const act = async (fn, done) => {
    if (isBusy()) return
    try { await run(async () => { await fn(); await load(); done?.() }) }
    catch (e) { onError(e.message) }
  }

  const save = () => act(async () => {
    const body = { ...form,
      weekday: form.schedule === 'weekly' ? Number(form.weekday) : null,
      day_of_month: form.schedule === 'monthly' ? Number(form.day_of_month) : null,
      once_date: form.schedule === 'once' ? form.once_date : null }
    if (editingId) await reminderService.updateCustom(editingId, body)
    else await reminderService.createCustom(body)
  }, () => {
    setForm(EMPTY); setEditingId(null)
    notify(editingId ? 'התזכורת עודכנה' : 'התזכורת נוספה')
  })

  const edit = r => {
    setEditingId(r.id)
    setForm({ ...EMPTY, ...r, once_date: r.once_date || '' })
  }

  return (
    <>
      <h3>התזכורות שלי</h3>
      <Muted as="p">
        צור תזכורת משלך: בחר יום ושעה, ומה יישלח למייל —
        טקסט שלך, או נתוני חודש עם קובץ מצורף.
      </Muted>
      {items.length > 0 && (
        <List>
          {items.map(r => (
            <Item key={r.id}>
              <label>
                <input type="checkbox" checked={r.enabled} disabled={busy}
                  aria-label={'הפעלת תזכורת: ' + describe(r)}
                  onChange={e => act(() =>
                    reminderService.updateCustom(r.id, { ...r, enabled: e.target.checked }))} />
                {describe(r)}
              </label>
              <Button type="button" disabled={busy} onClick={() => edit(r)}>עריכה</Button>
              <Button type="button" disabled={busy}
                onClick={() => act(() => reminderService.deleteCustom(r.id),
                  () => notify('התזכורת נמחקה'))}>מחיקה</Button>
            </Item>
          ))}
        </List>
      )}
      <Row>
        <Field>מה לשלוח
          <Select ariaLabel="מה לשלוח" value={form.kind} options={KIND_OPTIONS}
            disabled={busy} onChange={v => set('kind', v)} />
        </Field>
        <Field>מתי
          <Select ariaLabel="מתי" value={form.schedule} options={SCHEDULE_OPTIONS}
            disabled={busy} onChange={v => set('schedule', v)} />
        </Field>
        {form.schedule === 'weekly' && (
          <Field>יום
            <Select ariaLabel="יום בשבוע" value={form.weekday}
              options={WEEKDAY_OPTIONS} disabled={busy}
              onChange={v => set('weekday', v)} />
          </Field>
        )}
        {form.schedule === 'monthly' && (
          <Field>יום בחודש
            <TimeInput type="number" min="1" max="31" value={form.day_of_month}
              disabled={busy} aria-label="יום בחודש"
              onChange={e => set('day_of_month', e.target.value)} />
          </Field>
        )}
        {form.schedule === 'once' && (
          <Field>תאריך
            <TimeInput type="date" value={form.once_date} disabled={busy}
              aria-label="תאריך" onChange={e => set('once_date', e.target.value)} />
          </Field>
        )}
        <Field>שעה
          <TimeInput type="time" value={form.time} disabled={busy}
            aria-label="שעה" onChange={e => set('time', e.target.value)} />
        </Field>
      </Row>
      <Row>
        <TextInput type="text" value={form.text} disabled={busy} maxLength={500}
          placeholder={form.kind === 'plain' ? 'מה התזכורת? למשל: לשלם ארנונה'
            : 'טקסט נוסף למייל (לא חובה)'}
          aria-label="טקסט התזכורת"
          onChange={e => set('text', e.target.value)} />
        <Button type="button" $variant="primary" $loading={busy} disabled={busy}
          onClick={save}>
          {busy ? 'שומר…' : editingId ? 'שמירת שינויים' : 'הוספת תזכורת'}
        </Button>
        {editingId && (
          <Button type="button" disabled={busy}
            onClick={() => { setEditingId(null); setForm(EMPTY) }}>ביטול</Button>
        )}
      </Row>
    </>
  )
}
