import { useId } from 'react'
import {
  AmountField, AmountFieldInput, AmountHint, AmountLabel, AmountSuffix, AmountWrap,
} from './AmountInput.styles.js'

/** Keep only a valid decimal amount: digits + one dot (comma -> dot). */
export const sanitizeAmount = raw => {
  const cleaned = String(raw ?? '').replace(',', '.').replace(/[^\d.]/g, '')
  const [whole, ...rest] = cleaned.split('.')
  return rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole
}

/**
 * Amount field: real label, inputMode="decimal", ₪ suffix, no native
 * spinners, tabular numbers. Value stays a string (Number(value) at
 * submit, as before); onChange receives the sanitized string.
 * <AmountInput label="סכום" value={v} onChange={setV} required />
 * hideLabel keeps the label for screen readers only (inline forms).
 */
export default function AmountInput({
  label = 'סכום', hideLabel = false, value, onChange,
  placeholder = '0', disabled, required, autoFocus, name, hint, error, id,
}) {
  const autoId = useId()
  const inputId = id || autoId
  const hintId = hint || error ? `${inputId}-hint` : undefined
  return (
    <AmountField>
      <AmountLabel htmlFor={inputId} $hidden={hideLabel}>{label}</AmountLabel>
      {/* LTR inside the field so the number sits next to the ₪ suffix. */}
      <AmountWrap $disabled={disabled} dir="ltr">
        <AmountFieldInput
          id={inputId} name={name} type="text" inputMode="decimal"
          autoComplete="off" dir="ltr" style={{ textAlign: 'end' }}
          placeholder={placeholder} disabled={disabled} required={required}
          autoFocus={autoFocus} value={value ?? ''}
          aria-invalid={error ? 'true' : undefined} aria-describedby={hintId}
          onChange={e => onChange(sanitizeAmount(e.target.value))}
        />
        <AmountSuffix aria-hidden="true">₪</AmountSuffix>
      </AmountWrap>
      {(hint || error) && (
        <AmountHint id={hintId} $error={Boolean(error)} role={error ? 'alert' : undefined}>
          {error || hint}
        </AmountHint>
      )}
    </AmountField>
  )
}
