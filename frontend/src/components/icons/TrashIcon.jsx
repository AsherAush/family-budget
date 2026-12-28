import SvgIcon from './SvgIcon.jsx'

export default function TrashIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M4 7h16"/>
      <path d="M9 7V4h6v3"/>
      <path d="M6 7l1 14h10l1-14"/>
      <path d="M10 11v6"/>
      <path d="M14 11v6"/>
    </SvgIcon>
  )
}
