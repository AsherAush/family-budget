import { useRef, useState } from 'react'
import Icon from '../../components/icons/Icon.jsx'
import { Actions, Action, UploadAction, ActionIcon } from './QuickActions.styles.js'

/** Home quick actions: quick expense toggle, bank upload, generate recurring, insights. */
export default function QuickActions({ onToggleQuick, onUpload, onGenerateRecurring, onNavigate, notify, onError }) {
  const [busy, setBusy] = useState('')
  const inFlight = useRef(false)

  const uploadBank = async file => {
    if (inFlight.current) return
    inFlight.current = true
    setBusy('upload')
    try {
      const res = await onUpload('bank', file)
      notify(res.created !== undefined
        ? `נוצרו ${res.created} תנועות, דולגו ${res.skipped}`
        : (res.message || 'הקובץ עובד'))
    } catch (e) { onError(e.message) } finally { inFlight.current = false; setBusy('') }
  }

  const generate = async () => {
    if (inFlight.current) return
    inFlight.current = true
    setBusy('generate')
    try {
      const result = await onGenerateRecurring()
      notify(result.created ? `נוצרו ${result.created} תנועות קבועות` : 'הקבועות כבר נוצרו לחודש הזה', result.created ? 'success' : 'info')
    } catch (e) { onError(e.message) } finally { inFlight.current = false; setBusy('') }
  }

  return (
    <Actions>
      <Action $primary onClick={onToggleQuick}>
        <ActionIcon><Icon name="plus" size={18} /></ActionIcon> הוצאה מהירה
      </Action>
      <UploadAction $busy={busy === 'upload'}>
        <ActionIcon><Icon name="landmark" size={18} /></ActionIcon> {busy === 'upload' ? 'מעלה…' : 'העלה דף בנק'}
        <input type="file" className="visually-hidden-file" disabled={!!busy}
               aria-label="העלאת דף בנק" onChange={e => { e.target.files[0] && uploadBank(e.target.files[0]); e.target.value = '' }} />
      </UploadAction>
      <Action disabled={!!busy} onClick={generate}>
        <ActionIcon><Icon name="repeat" size={18} /></ActionIcon> {busy === 'generate' ? 'יוצר…' : 'צור קבועות'}
      </Action>
      <Action onClick={() => onNavigate('insights')}>
        <ActionIcon><Icon name="sparkles" size={18} /></ActionIcon> תובנות
      </Action>
    </Actions>
  )
}
