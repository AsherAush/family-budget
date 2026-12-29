import { useEffect, useMemo, useRef, useState } from 'react'
import { createApiClient, tokenStorage } from '../../api/client.js'
import { createServices } from '../../api/services.js'
import Icon from '../icons/Icon.jsx'
import { Chip, Field, TextInput } from './SmartCategorizeField.styles.js'

/**
 * Smart store/expense field: type "אושר עד" and the category +
 * subcategory are detected (learned rules first, then dictionary).
 * Debounced suggest call; the parent applies the suggestion and
 * manual category changes afterwards win until the text changes.
 * Self-contained service (token + active household from storage)
 * so every add form can drop it in without prop drilling.
 */
export default function SmartCategorizeField({ value, disabled, onChange }) {
  const [suggestion, setSuggestion] = useState(null)
  const seq = useRef(0)
  const suggest = useMemo(() => {
    const email = localStorage.getItem('account-email') || ''
    const householdId = email
      ? localStorage.getItem('active-household:' + email) : null
    const services = createServices(createApiClient({
      token: tokenStorage.get(), householdId,
    }))
    return services.transactionService.suggest
  }, [])

  useEffect(() => {
    const text = value.trim()
    if (text.length < 2) { setSuggestion(null); return undefined }
    const mySeq = ++seq.current
    const timer = setTimeout(async () => {
      try {
        const result = await suggest(text)
        if (seq.current !== mySeq) return
        setSuggestion(result)
        if (result) onChange(text, result)
      } catch { /* suggest is best-effort; manual pick still works */ }
    }, 350)
    return () => clearTimeout(timer)
    // onChange identity changes per render; text is the real trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, suggest])

  return (
    <Field>
      מה קנית / איפה? (לא חובה)
      <TextInput
        disabled={disabled}
        value={value}
        placeholder="למשל: אושר עד"
        aria-label="מה קנית או איפה"
        onChange={e => { setSuggestion(null); onChange(e.target.value, null) }}
      />
      {suggestion && (
        <Chip role="status">
          <Icon name="sparkles" size={14} />
          זוהה: {suggestion.category}
          {suggestion.subcategory ? ' ← ' + suggestion.subcategory : ''}
          {suggestion.source === 'learned' ? ' (מהבחירה שלך)' : ''}
        </Chip>
      )}
    </Field>
  )
}
