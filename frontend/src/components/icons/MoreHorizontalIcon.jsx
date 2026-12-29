import SvgIcon from './SvgIcon.jsx'

export default function MoreHorizontalIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <circle cx="5" cy="12" r="1" fill="currentColor" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      <circle cx="19" cy="12" r="1" fill="currentColor" />
    </SvgIcon>
  )
}
