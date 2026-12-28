import SvgIcon from './SvgIcon.jsx'

export default function ArrowDownIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 5v14"/>
      <path d="M5.5 12.5 12 19l6.5-6.5"/>
    </SvgIcon>
  )
}
