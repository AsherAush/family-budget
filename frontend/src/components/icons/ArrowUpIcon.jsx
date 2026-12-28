import SvgIcon from './SvgIcon.jsx'

export default function ArrowUpIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 19V5"/>
      <path d="M5.5 11.5 12 5l6.5 6.5"/>
    </SvgIcon>
  )
}
