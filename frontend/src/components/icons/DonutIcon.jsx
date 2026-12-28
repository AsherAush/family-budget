import SvgIcon from './SvgIcon.jsx'

export default function DonutIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <circle cx="12" cy="12" r="9"/>
      <circle cx="12" cy="12" r="3.5"/>
    </SvgIcon>
  )
}
