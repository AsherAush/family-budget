import { useRef, useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { Button } from './Button.jsx'
import { Message, TextBlock, Title, Wrap } from './ErrorState.styles.js'

/**
 * Load-failure state, distinct from "no data yet": says what failed
 * and offers a retry. $compact renders a one-line strip for partial
 * failures next to content that did load.
 */
export default function ErrorState({
  title = 'לא הצלחנו לטעון את הנתונים',
  message = '',
  onRetry,
  compact = false,
}) {
  const [busy, setBusy] = useState(false)
  const retrying = useRef(false)

  const retry = async () => {
    if (!onRetry || retrying.current) return
    retrying.current = true
    setBusy(true)
    try { await onRetry() } catch { /* reload hooks surface their own error */ }
    finally { retrying.current = false; setBusy(false) }
  }

  return (
    <Wrap $compact={compact} role="alert">
      <TextBlock>
        <Title><Icon name="alert" size={18} /> {title}</Title>
        {message && <Message>{message}</Message>}
        {!compact && <Message>זה לא אומר שאין נתונים — כנראה בעיית חיבור או שרת. נסה שוב.</Message>}
      </TextBlock>
      {onRetry && (
        <Button $variant="primary" disabled={busy} onClick={retry}>
          {busy ? 'טוען…' : <><Icon name="repeat" size={16} /> נסה שוב</>}
        </Button>
      )}
    </Wrap>
  )
}
