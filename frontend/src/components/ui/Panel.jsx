import Icon from '../icons/Icon.jsx'
import { PanelActions, PanelHead, PanelRoot, PanelTitle } from './Panel.styles.js'

/**
 * Section panel: card surface + optional header (title/icon/actions).
 * Replaces the ~14 hand-rolled Panel styled(Card) definitions as pages
 * migrate. `titleAs` keeps heading order correct per page.
 * <Panel title="תקציבים" icon="target" actions={<Button…/>}>…</Panel>
 */
export default function Panel({
  title, icon, actions, titleAs = 'h2', id, className, children, ...rest
}) {
  return (
    <PanelRoot id={id} className={className} {...rest}>
      {(title || actions) && (
        <PanelHead>
          {title && (
            <PanelTitle as={titleAs}>
              {icon && <Icon name={icon} />} {title}
            </PanelTitle>
          )}
          {actions && <PanelActions>{actions}</PanelActions>}
        </PanelHead>
      )}
      {children}
    </PanelRoot>
  )
}
