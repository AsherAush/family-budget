import Icon from '../icons/Icon.jsx'
import { KpiHint, KpiLabel, KpiRoot, KpiValue } from './KpiCard.styles.js'

/**
 * Single KPI card (replaces the 3 hand-rolled variants as pages migrate).
 * tone: income | expense | saving | warning | negative | rate | accent.
 * `value` is a node (formatted amount / AnimatedNumber / percent);
 * `hint` is a delta/sub-line; children render below (e.g. ProgressBar).
 */
export default function KpiCard({ label, icon, value, tone, hint, hintTone, children }) {
  return (
    <KpiRoot>
      <KpiLabel>{icon && <Icon name={icon} size={16} />} {label}</KpiLabel>
      <KpiValue $tone={tone}>{value}</KpiValue>
      {hint && <KpiHint $tone={hintTone}>{hint}</KpiHint>}
      {children}
    </KpiRoot>
  )
}
