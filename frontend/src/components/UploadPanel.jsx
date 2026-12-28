import { useState } from 'react'
import { fmt } from '../utils/format.js'

const UPLOAD_BOXES = [
  { key: 'bank', icon: '🏦', title: 'דף פירוט בנק / כרטיס אשראי', hint: 'PDF, CSV או Excel — המערכת מקטלגת לבד' },
  { key: 'invoice', icon: '🧾', title: 'חשבונית', hint: 'תמונה או PDF — נקראת ומקוטלגת לבד' },
]

function describeResult(res) {
  if (res.status === 'created') return '✅ נוספה תנועה: ' + res.transaction.category + ' ' + fmt(res.transaction.amount)
  if (res.message) return 'ℹ️ ' + res.message
  if (res.created !== undefined) return `✅ נוצרו ${res.created} תנועות, דולגו ${res.skipped}`
  return 'שגיאה: ' + (res.detail || JSON.stringify(res))
}

/** File picking + status message; the actual upload is injected. */
export default function UploadPanel({ id, onUpload, notify }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState('')

  const handleFile = async (key, file) => {
    setBusy(key)
    setMessage('מעלה ומעבד את ' + file.name + ' …')
    try {
      const text = describeResult(await onUpload(key, file))
      setMessage(text)
      notify?.(text.replace(/^[✅ℹ️❌]\s*/, ''), text.startsWith('❌') ? 'error' : 'success')
    } catch (e) {
      setMessage('❌ ' + e.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <section id={id} className="panel upload-panel">
      <h2>ייבוא אוטומטי 📥</h2>
      <div className="upload-grid">
        {UPLOAD_BOXES.map(box => (
          <label key={box.key} className={'upload-box' + (busy === box.key ? ' busy' : '')}>
            <span className="upload-icon">{box.icon}</span>
            <strong>{box.title}</strong>
            <small>{box.hint}</small>
            <input type="file" hidden onChange={e => { e.target.files[0] && handleFile(box.key, e.target.files[0]); e.target.value = '' }} />
          </label>
        ))}
      </div>
      {message && <p className="upload-msg">{message}</p>}
    </section>
  )
}
