import { CAT_ICONS } from '../../domain/constants.js'
import Icon from './Icon.jsx'

/** Icon for a budget category, falling back to a plain tag. */
export default function CategoryIcon({ category, size, className }) {
  return <Icon name={CAT_ICONS[category] || 'tag'} size={size} className={className} />
}
