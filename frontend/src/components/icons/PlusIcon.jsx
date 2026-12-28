import SvgIcon from './SvgIcon.jsx'

export default function PlusIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 5v14"/>
      <path d="M5 12h14"/>
    </SvgIcon>
  )
}
