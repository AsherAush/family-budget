import { useState } from 'react'
import Icon from '../../components/icons/Icon.jsx'

/** Home quick actions: quick expense toggle, bank upload, generate recurring, insights. */
export default function QuickActions({ onToggleQuick, onUpload, onGenerateRecurring, onNavigate, notify, onError }) {
  const [busy, setBusy] = useState('')

  const uploadBank = async file => {
    setBusy('upload')
    try {
      const res = await onUpload('bank', file)
      notify(res.created !== undefined
        ? `נוצרו ${res.created} תנועות, דולגו ${res.skipped}`
        : (res.message || 'הקובץ עובד'))
    } catch (e) { onError(e.message) } finally { setBusy('') }
  }

  const generate = async () => {
    setBusy('generate')
    try {
      const result = await onGenerateRecurring()
      notify(result.created ? `נוצרו ${result.created} תנועות קבועות` : 'הקבועות כבר נוצרו לחודש הזה', result.created ? 'success' : 'info')
    } catch (e) { onError(e.message) } finally { setBusy('') }
  }

  return (
    <div className="home-actions reveal">
      <button className="home-action primary-action" onClick={onToggleQuick}>
        <span><Icon name="plus" size={18} /></span> הוצאה מהירה
      </button>
      <label className={'home-action' + (busy === 'upload' ? ' busy' : '')}>
        <span><Icon name="landmark" size={18} /></span> {busy === 'upload' ? 'מעלה…' : 'העלה דף בנק'}
        <input type="file" hidden onChange={e => { e.target.files[0] && uploadBank(e.target.files[0]); e.target.value = '' }} />
      </label>
      <button className="home-action" disabled={busy === 'generate'} onClick={generate}>
        <span><Icon name="repeat" size={18} /></span> {busy === 'generate' ? 'יוצר…' : 'צור קבועות'}
      </button>
      <button className="home-action" onClick={() => onNavigate('insights')}>
        <span><Icon name="sparkles" size={18} /></span> תובנות
      </button>
    </div>
  )
}
