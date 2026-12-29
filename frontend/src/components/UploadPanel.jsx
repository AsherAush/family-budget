import { useRef, useState } from 'react'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import { Box, BoxIcon, Grid, Hint, Msg, Panel } from './UploadPanel.styles.js'

const UPLOAD_BOXES = [
  { key: 'bank', icon: 'landmark', title: 'דף פירוט בנק / כרטיס אשראי', hint: 'PDF, CSV או Excel — המערכת מקטלגת לבד' },
  { key: 'invoice', icon: 'receipt', title: 'חשבונית', hint: 'תמונה או PDF — נקראת ומקוטלגת לבד' },
]

function describeResult(res) {
  if (res.status === 'created') return { kind: 'success', text: 'נוספה תנועה: ' + res.transaction.category + ' ' + fmt(res.transaction.amount) }
  if (res.message) return { kind: 'info', text: res.message }
  if (res.created !== undefined) return { kind: 'success', text: `נוצרו ${res.created} תנועות, דולגו ${res.skipped}` }
  return { kind: 'error', text: 'שגיאה: ' + (res.detail || JSON.stringify(res)) }
}

/** File picking + status message; the actual upload is injected. */
export default function UploadPanel({ id, onUpload, notify }) {
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState('')
  const uploading = useRef(false)

  const handleFile = async (key, file) => {
    if (uploading.current) return
    uploading.current = true
    setBusy(key)
    setMessage({ kind: 'info', text: 'מעלה ומעבד את ' + file.name + ' …' })
    try {
      const result = describeResult(await onUpload(key, file))
      setMessage(result)
      notify?.(result.text, result.kind)
    } catch (e) {
      setMessage({ kind: 'error', text: e.message })
    } finally {
      uploading.current = false
      setBusy('')
    }
  }

  return (
    <Panel id={id}>
      <h2><Icon name="upload" /> ייבוא אוטומטי</h2>
      <Grid>
        {UPLOAD_BOXES.map(box => (
          <Box key={box.key} $busy={busy === box.key}>
            <BoxIcon><Icon name={box.icon} size={28} /></BoxIcon>
            <strong>{box.title}</strong>
            <Hint>{box.hint}</Hint>
            <input type="file" className="visually-hidden-file" disabled={!!busy}
                   aria-label={'העלאת ' + box.title} onChange={e => { e.target.files[0] && handleFile(box.key, e.target.files[0]); e.target.value = '' }} />
          </Box>
        ))}
      </Grid>
      {message && (
        <Msg role="status">
          <Icon name={message.kind === 'error' ? 'x' : message.kind === 'info' ? 'info' : 'check'} size={16} /> {message.text}
        </Msg>
      )}
    </Panel>
  )
}
