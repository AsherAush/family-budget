import SvgIcon from './SvgIcon.jsx'

export default function TargetIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <circle cx="12" cy="12" r="9"/>
      <circle cx="12" cy="12" r="5.5"/>
      <circle cx="12" cy="12" r="2"/>
    </SvgIcon>
  )
}
