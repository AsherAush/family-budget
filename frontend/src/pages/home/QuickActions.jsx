import { useRef, useState } from 'react'
import Icon from '../../components/icons/Icon.jsx'
import { Actions, Action, ActionIcon, UploadAction } from './QuickActions.styles.js'

/**
 * Home actions (things you do, not doors to pages): quick add for any
 * transaction type, bank-statement upload, generate recurring. The
 * insights door was removed — insight chips below already lead there.
 * Upload/generate keep their double-submit guards and toasts.
 */
export default function QuickActions({
  quickOpen, onToggleQuick, onUpload, onGenerateRecurring, notify, onError,
}) {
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
    <Actions aria-label="פעולות מהירות">
      <Action $primary aria-expanded={quickOpen} onClick={onToggleQuick}>
        <ActionIcon><Icon name="plus" size={18} /></ActionIcon> הוספה מהירה
      </Action>
      <UploadAction $busy={busy === 'upload'}>
        <ActionIcon><Icon name="landmark" size={18} /></ActionIcon>
        {busy === 'upload' ? 'מעלה ומעבד…' : 'העלה דף בנק'}
        <input
          type="file"
          className="visually-hidden-file"
          accept=".csv,.xlsx,.xlsm,.pdf"
          disabled={!!busy}
          aria-label="העלאת דף בנק (CSV, Excel או PDF, עד 15MB)"
          onChange={e => { e.target.files[0] && uploadBank(e.target.files[0]); e.target.value = '' }}
        />
      </UploadAction>
      <Action disabled={!!busy} onClick={generate}>
        <ActionIcon><Icon name="repeat" size={18} /></ActionIcon>
        {busy === 'generate' ? 'יוצר…' : 'צור קבועות'}
      </Action>
    </Actions>
  )
}
