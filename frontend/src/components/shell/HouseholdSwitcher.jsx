import Icon from '../icons/Icon.jsx'
import Select from '../ui/Select.jsx'
import { Root, SwitcherLabel, ViewerChip } from './HouseholdSwitcher.styles.js'

/** Option label: display-ready name, plus whose it is / read-only. */
function optionLabel(household) {
  const parts = [household.name]
  if (!household.is_own && household.owner_name
      && !household.name.includes(household.owner_name)) {
    parts.push(household.owner_name)
  }
  if (household.role === 'viewer') parts.push('צפייה בלבד')
  return parts.join(' · ')
}

/**
 * Workspace switcher between the user's own household ("שלי") and a
 * shared one ("התקציב שלנו" / custom name). Rendered in the sidebar
 * (desktop) and the top bar (tablet/mobile, see styles) so the
 * active workspace is always visible and switchable. With a single
 * household there is nothing to switch — the sidebar brand subtitle
 * carries the name — except a viewer still gets the role chip.
 */
export default function HouseholdSwitcher({
  households, activeId, activeHousehold, onSelect,
  variant = 'sidebar', className,
}) {
  const isViewer = activeHousehold?.role === 'viewer'
  if (!households || households.length <= 1) {
    if (!isViewer) return null
    return (
      <Root $variant={variant} $chipOnly className={className} data-tour="household">
        <ViewerChip $variant={variant}>
          <Icon name="eye" size={14} /> צפייה בלבד
        </ViewerChip>
      </Root>
    )
  }

  return (
    <Root $variant={variant} className={className} data-tour="household">
      {variant === 'sidebar' && (
        <SwitcherLabel aria-hidden="true">משק בית פעיל</SwitcherLabel>
      )}
      <Select
        ariaLabel="מעבר בין משקי בית"
        value={activeId}
        onChange={onSelect}
        options={households.map(household => ({
          value: household.id,
          label: optionLabel(household),
          icon: household.is_own ? 'wallet' : 'home',
        }))}
      />
      {isViewer && (
        <ViewerChip $variant={variant}>
          <Icon name="eye" size={14} /> צפייה בלבד
        </ViewerChip>
      )}
    </Root>
  )
}
