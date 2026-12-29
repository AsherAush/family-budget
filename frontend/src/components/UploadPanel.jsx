import { useRef, useState } from 'react'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import Panel from './ui/Panel.jsx'
import { Box, BoxIcon, Description, Grid, Hint, Msg } from './UploadPanel.styles.js'

const UPLOAD_BOXES = [
  {
    key: 'bank', icon: 'landmark', title: 'דף פירוט בנק / כרטיס אשראי',
    hint: 'CSV, Excel‏ (.xlsx / .xlsm) או PDF — המערכת מקטלגת לבד',
    accept: '.csv,.xlsx,.xlsm,.pdf',
    ariaLabel: 'העלאת דף פירוט בנק או כרטיס אשראי: CSV, Excel או PDF, עד 15MB',
  },
  {
    key: 'invoice', icon: 'receipt', title: 'חשבונית (OCR)',
    hint: 'תמונה או PDF — הסכום נקרא ומקוטלג לבד',
    accept: 'image/*,.pdf',
    ariaLabel: 'העלאת חשבונית לקריאת OCR: תמונה או PDF, עד 15MB',
  },
]

function describeResult(res) {
  if (res.status === 'created') return { kind: 'success', text: 'נוספה תנועה: ' + res.transaction.category + ' ' + fmt(res.transaction.amount) }
  if (res.message) return { kind: 'info', text: res.message }
  if (res.created !== undefined) return { kind: 'success', text: `נוצרו ${res.created} תנועות, דולגו ${res.skipped}` }
  return { kind: 'error', text: 'שגיאה: ' + (res.detail || JSON.stringify(res)) }
}

/**
 * Import section: bank statement (CSV/Excel/PDF) and invoice OCR
 * (image/PDF), each up to 15MB. File picking + status message only;
 * the actual upload is injected and its double-submit guard and
 * result handling are unchanged.
 */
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
    <Panel id={id} title="ייבוא תנועות" icon="upload">
      <Description>
        העלאת קובץ אחד בכל פעם, עד 15MB. דף בנק: CSV, Excel‏ (.xlsx / .xlsm) או PDF.
        חשבונית: תמונה או PDF, נקראת ב־OCR. התנועות מקוטלגות אוטומטית,
        וכפילויות מדויקות מדולגות.
      </Description>
      <Grid>
        {UPLOAD_BOXES.map(box => (
          <Box key={box.key} $busy={busy === box.key} $disabled={Boolean(busy)}>
            <BoxIcon><Icon name={box.icon} size={28} /></BoxIcon>
            <strong>{box.title}</strong>
            <Hint>{busy === box.key ? 'מעלה ומעבד…' : box.hint}</Hint>
            <Hint>עד 15MB</Hint>
            <input
              type="file"
              className="visually-hidden-file"
              accept={box.accept}
              disabled={!!busy}
              aria-label={box.ariaLabel}
              onChange={e => { e.target.files[0] && handleFile(box.key, e.target.files[0]); e.target.value = '' }}
            />
          </Box>
        ))}
      </Grid>
      {message && (
        <Msg $kind={message.kind} role={message.kind === 'error' ? 'alert' : 'status'}>
          <Icon
            name={message.kind === 'error' ? 'x' : message.kind === 'info' ? 'info' : 'check'}
            size={16}
          /> {message.text}
        </Msg>
      )}
    </Panel>
  )
}
