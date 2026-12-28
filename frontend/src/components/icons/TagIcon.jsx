import SvgIcon from './SvgIcon.jsx'

export default function TagIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M3.5 3.5H12L20.5 12a2 2 0 0 1 0 2.8L14.8 20.5a2 2 0 0 1-2.8 0L3.5 12Z"/>
      <path d="M7.5 7.5h.01"/>
    </SvgIcon>
  )
}
