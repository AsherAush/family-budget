import Icon from '../icons/Icon.jsx'
import {
  EmptyAction, EmptyDescription, EmptyIcon, EmptyTitle, EmptyWrap,
} from './EmptyState.styles.js'

/**
 * "No data yet" state with a next action — distinct from ErrorState
 * (load failure) and from the legacy styled EmptyState in text.js.
 * <EmptyState icon="sprout" title="עדיין אין יעדים"
 *             description="…" action={<Button…/>} />
 */
export default function EmptyState({ icon, title, description, action, compact = false }) {
  return (
    <EmptyWrap $compact={compact}>
      {icon && <EmptyIcon><Icon name={icon} size={24} /></EmptyIcon>}
      {title && <EmptyTitle>{title}</EmptyTitle>}
      {description && <EmptyDescription>{description}</EmptyDescription>}
      {action && <EmptyAction>{action}</EmptyAction>}
    </EmptyWrap>
  )
}
